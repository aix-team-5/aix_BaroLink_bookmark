// 담당: 팀원 D · 이슈 #15 · 명세: N30 (F01~F04, F08, F12) · 크롬 API: C09~C12, C16
// 화면의 시작점. 크롬 북마크 알림과 저장소 알림은 이 파일만 받고, 화면 파일(view/*)의 그리기 함수를 부른다.

// 화면 연결 방식 (docs/file-structure.md 12번, 명세 v13)
// - 각 파일은 newtab.html의 자기 칸 안만 그린다. 이 파일의 칸: #header, #web-search, #all-bookmarks, #dock
// - 화면 파일끼리는 서로 부르지 않는다. 다른 화면 파일의 동작이 필요한 그리기 함수에는 동작 묶음(actions)을 넘긴다.
// - 북마크나 저장 항목이 바뀌면 renderAll을 다시 부른다. 그리기 함수는 자기 칸을 비우고 다시 그린다.

import { loadTree, openBookmark, touchBookmarksBarIfPending } from "./bookmarks.js";
import { load, loadPhotos, cleanupMissing, unpin } from "./store.js";
import { getTargets, makePlan, suggestNewFolders } from "./plan.js";
import { suggestForNew } from "./classify.js";
import { pickForgotten } from "./forgotten.js";
import { appIcon, applyAppearance, icon, showToast } from "./ui.js";
import { runWebSearch, rankBookmarkHits } from "./search.js";
import { makeDraggable } from "./dnd.js";
import { showFolders, openFolderPopup, showContextMenu } from "./view/folders.js";
import { showForgotten } from "./view/forgottenFolder.js";
import { showResultNotice, showHistory } from "./view/history.js";
import { showFirstCard, showOrganizeDialog, showPinPicker } from "./view/cards.js";
import { showProfile } from "./view/profile.js";

// 고정됨(독)에 넣을 수 있는 최대 개수. store.js의 MAX_PINNED와 같다 (F08-06)
const DOCK_MAX = 10;

// 분류표는 이 파일이 읽어서 계산 파일(plan 등)에 넘긴다 (화면 파일·계산 파일은 fetch하지 않는다)
let categories = null;

// 가장 최근에 읽은 상태 (알림이 오면 다시 읽어 갱신한다)
let lastTree = null;

// 다시 그리기가 겹쳐서 여러 번 돌지 않도록 모은다
let rerenderTimer = null;
const RERENDER_DELAY_MS = 100;

// 읽기가 겹쳐 시작되면 가장 나중에 시작한 것만 화면에 그린다 (옛 결과가 새 결과를 덮지 않게)
let refreshSeq = 0;

// 지금 칸에 그려 둔 첫 정리 카드의 계획 요약. 같으면 다시 그리지 않는다 (깜빡임 방지)
let drawnFirstCardKey = null;

// 우리 정리가 옮기는 중이라는 표시(pendingMoves)가 남아 있는 시간. store.js의 PENDING_TTL(1분)과 같다
const PENDING_WINDOW_MS = 60000;

// 분류표를 한 번 읽어 둔다
async function loadCategories() {
  if (categories) return categories;
  try {
    const response = await fetch(chrome.runtime.getURL("data/categories.json"));
    categories = await response.json();
  } catch (error) {
    console.warn("분류표를 읽지 못했어요", error);
    categories = { categories: [], noCategorySites: [] };
  }
  return categories;
}

// 다른 화면 파일의 동작이 필요할 때 쓰는 묶음. 화면 파일끼리 직접 부르지 않게 한다
const actions = {
  openFolder: (folderId) => openFolderPopup(folderId),
  showResultNotice: (entry) => showResultNotice(entry),
  // { x, y, container }를 그대로 넘긴다 (명세 v19 N30·N41). 잊고 있던 북마크 팝업 안의 우클릭은 container로 그 팝업을 준다 (F15-09)
  showContextMenu: (bookmark, options) => showContextMenu(bookmark, options),
  // F06-04 북마크바 제외·사용자 폴더 포함: 범위를 바꿔 첫 정리 계획을 다시 세운다. cards.js는 plan.js를 부르지 않으므로 여기서 세운다
  replan: (options) => replanFirst(options),
};

// actions.replan(options) → { plan, folders }
// options: getTargets(N19)의 { excludeBar, includeFolderIds }. plan: makePlan(N20) 결과 (folders 또는 pin), 세울 수 없으면 null
// folders: 범위에 넣을 수 있는 사용자 폴더 [{ id, title, path, count }]. count는 그 폴더를 넣으면 늘어나는 정리 대상 수
function replanFirst(options) {
  if (!lastTree || !categories) return null;
  const now = Date.now();
  const stored = currentStored();
  const scope = {
    excludeBar: Boolean(options?.excludeBar),
    includeFolderIds: Array.isArray(options?.includeFolderIds) ? options.includeFolderIds.map(String) : [],
  };
  const targets = safeCall(() => getTargets(lastTree, stored, scope, now), []);
  const plan = safeCall(() => makePlan(targets, categories), null);
  return { plan, folders: includableFolders(stored, now) };
}

// 범위에 넣을 수 있는 사용자 폴더: 넣으면 정리 대상이 하나 이상 늘어나는 폴더만 (관리자 폴더·고르지 않은 루트·가져오기 폴더는 빠진다)
// 무엇이 늘어나는지는 getTargets로 직접 세서, 가져오기 폴더처럼 이미 대상인 폴더나 고를 북마크가 없는 폴더가 목록에 나오지 않게 한다
function includableFolders(stored, now) {
  const base = new Set(safeCall(() => getTargets(lastTree, stored, {}, now), []).map((bookmark) => String(bookmark.id)));
  const folders = [];
  for (const folder of lastTree.folders) {
    if (folder.rootType === "managed" || folder.rootChosen === false) continue;
    const added = safeCall(() => getTargets(lastTree, stored, { includeFolderIds: [String(folder.id)] }, now), [])
      .filter((bookmark) => !base.has(String(bookmark.id))).length;
    if (added > 0) folders.push({ id: String(folder.id), title: folder.title, path: folder.path ?? [], count: added });
  }
  return folders;
}

// 뼈대 확인용 문구를 지운다 (화면을 그리기 시작하면 필요 없다)
function removeSkeletonNote() {
  document.getElementById("skeleton-note")?.remove();
}

// N30: 화면의 시작점. 헤더·날짜·웹 검색·모든 북마크·고정됨(독)을 직접 그리고, 각 화면 파일의 그리기 함수를 부른다
export function renderAll(tree, stored) {
  lastTree = tree;
  removeSkeletonNote();

  const bookmarks = tree?.bookmarks ?? [];
  const now = Date.now();

  // 직접 그리는 칸
  renderHeader(stored);
  renderWebSearch();
  renderAllBookmarks(bookmarks, stored);
  // 웹 검색창 아래 패널이 열려 있으면 새 북마크 목록(searchPool)으로 다시 찾는다. 검색창은 다시 만들지 않는다
  refreshSearchPanel();
  renderDock(bookmarks, stored);

  // 화면 파일에 맡기는 칸
  // 내 폴더 줄 (folders.js)
  showFolders(tree);

  // 잊고 있던 북마크 (forgotten.js로 고르고, forgottenFolder.js가 그린다)
  const forgotten = safeCall(() => pickForgotten(bookmarks, stored, now), []);
  showForgotten(forgotten, actions);

  // 첫 정리 카드 (plan.js로 계획을 세우고, cards.js가 그린다)
  renderFirstCard(tree, stored, now);
}

// 우리 정리가 북마크를 옮기는 중이거나 막 끝났는지. pendingMoves에 1분 안의 표시가 있으면 true다
// 옮길 때마다 알림이 와서 다시 그려지는데, 그때마다 남은 북마크로 계획을 새로 세우면 카드가 깜빡이고
// 정리가 끝난 뒤에도 두 번째 카드가 남는다 (상태가 "done"이 되기 전에 시작된 다시 그리기가 "pending"으로 읽음)
function isOrganizing(stored, now) {
  const pending = stored?.pendingMoves;
  if (!pending || typeof pending !== "object") return false;
  return Object.values(pending).some((entry) => entry && now - entry.at < PENDING_WINDOW_MS);
}

// 계획의 요약 열쇠: 폴더 이름·개수와 나머지 수. 이게 같으면 카드를 다시 그릴 필요가 없다
function planKey(plan) {
  if (plan.type !== "folders") return `${plan.type}:${plan.reason ?? ""}`;
  const folders = plan.folders.map((folder) => `${folder.name}:${folder.items.length}`).join("|");
  return `folders:${folders}:${plan.rest}`;
}

function renderFirstCard(tree, stored, now) {
  const firstCardState = stored?.state?.firstCard ?? "pending";
  // 이미 처리했거나(done·later) 분류표가 아직 없으면 그리지 않는다
  if (firstCardState !== "pending" || !categories) return;
  // 정리가 진행 중이거나 막 끝났으면 카드를 건드리지 않는다. 카드는 cards.js가 정리를 끝내며 스스로 지운다
  if (isOrganizing(stored, now)) return;

  const targets = safeCall(() => getTargets(tree, stored, {}, now), []);
  const plan = safeCall(() => makePlan(targets, categories), null);
  if (!plan) return;

  // 카드가 이미 칸에 있고 계획 요약이 같으면 다시 그리지 않는다. [나중에] 등으로 칸이 비었으면 다시 그린다
  const slot = document.getElementById("organize-suggestion");
  const key = planKey(plan);
  if (slot && slot.childElementCount > 0 && key === drawnFirstCardKey) return;

  showFirstCard(plan, actions);
  drawnFirstCardKey = key;
}

// 계산 함수(아직 뼈대일 수 있음)가 던져도 화면 전체가 멈추지 않게 감싼다
function safeCall(fn, fallback) {
  try {
    return fn();
  } catch (error) {
    console.warn("계산 중 오류", error);
    return fallback;
  }
}

// ----- #header -----
function renderHeader(stored) {
  const header = document.getElementById("header");
  if (!header) return;
  header.replaceChildren();

  const brand = document.createElement("div");
  brand.className = "brand";
  const logo = document.createElement("span");
  logo.className = "brand__logo";
  logo.appendChild(icon("bookmark", 24));
  const name = document.createElement("span");
  name.className = "brand__name";
  name.textContent = "바로링크";
  brand.append(logo, name);

  const groupActions = document.createElement("div");
  groupActions.className = "header__actions";

  // 이동 버튼 (좁은 화면에서는 숨긴다)
  const toFolders = makeHeaderButton("내 폴더", "folder", "hide-below-md", () => {
    document.getElementById("my-folders")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  // 모든 북마크는 최근 2줄만 보이므로, 이 버튼으로 갈 때는 펼친 뒤 내려간다
  const toAll = makeHeaderButton("모든 북마크", "grid", "hide-below-md", () => {
    setAllExpanded(true);
    document.getElementById("all-bookmarks")?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
  });

  // [정리하기 · N] — 정리 안 된 새 북마크 수 (F10-02). '그대로 두기'로 둔 것은 빼고 센다 (F10-05)
  const newCount = newBookmarkIds(lastTree?.bookmarks ?? [], stored).size;
  const organizeBtn = document.createElement("button");
  organizeBtn.type = "button";
  organizeBtn.className = "btn";
  organizeBtn.appendChild(icon("sparkles", 16));
  const label = document.createElement("span");
  label.className = "hide-below-sm";
  label.textContent = "정리하기";
  organizeBtn.appendChild(label);
  if (newCount > 0) {
    const badge = document.createElement("span");
    badge.className = "badge-count";
    badge.textContent = String(newCount);
    organizeBtn.appendChild(badge);
  }
  organizeBtn.addEventListener("click", () => {
    if (!lastTree || !categories) return;
    const now = Date.now();
    // 정리가 진행 중이거나 막 끝났으면(pendingMoves 1분) 열지 않고 이유를 알린다. 눌러도 반응이 없으면 고장으로 보인다 (리뷰 반영)
    if (isOrganizing(currentStored(), now)) {
      showToast("정리하는 중이에요. 잠시 뒤에 다시 눌러 주세요");
      return;
    }
    // 첫 정리를 마친 뒤의 [정리하기 · N]은 새 북마크 정리 창을 연다 (F10-04)
    if (currentStored()?.state?.firstCard === "done") {
      openNewOrganize();
      return;
    }
    const targets = safeCall(() => getTargets(lastTree, currentStored(), {}, now), []);
    const plan = safeCall(() => makePlan(targets, categories), null);
    if (!plan) return;
    // [나중에]로 닫았던 첫 정리 카드를 다시 연다 (F06-06). 창을 바로 열지 않는다
    showFirstCard(plan, actions);
    drawnFirstCardKey = planKey(plan);
    // 아래로 내린 상태에서 눌러도 카드가 보이게 한다
    document.getElementById("organize-suggestion")?.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  // 정리 기록 버튼
  const historyBtn = makeHeaderButton("", "history", "btn--icon", () => showHistory());
  historyBtn.setAttribute("aria-label", "정리 기록");

  groupActions.append(toFolders, toAll, organizeBtn, historyBtn, makeAccountButton(stored));
  header.append(brand, groupActions);
}

// 대체 이미지(avatarPreset)로 쓸 수 있는 ID. img/avatars/ID.svg와 같다. 목록에 없는 값은 사람 아이콘으로 그린다
const AVATAR_PRESETS = ["lavender", "peach", "sky", "mint", "pink", "slate"];

// 헤더 맨 오른쪽 계정 동그라미 (F18-01). 올린 사진 → 대체 이미지 → 사람 모양 선 아이콘 순으로 보여 주고, 누르면 내 정보 창을 연다
function makeAccountButton(stored) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "account";
  button.setAttribute("aria-label", "내 정보와 꾸미기");
  button.setAttribute("aria-haspopup", "dialog");

  const photo = lastPhotos.profilePhoto;
  const preset = stored?.appearance?.avatarPreset;
  if (typeof photo === "string" && photo.startsWith("data:image/")) {
    const img = document.createElement("img");
    img.src = photo;
    img.alt = "";
    button.appendChild(img);
  } else if (typeof preset === "string" && AVATAR_PRESETS.includes(preset)) {
    const img = document.createElement("img");
    img.src = `img/avatars/${preset}.svg`;
    img.alt = "";
    button.appendChild(img);
  } else {
    button.classList.add("account--empty");
    button.appendChild(icon("user", 20));
  }
  button.addEventListener("click", openProfile);
  return button;
}

// 내 정보 창을 연다 (F18-02·03). 창은 view/profile.js가 #dialogs에 붙인다. 이메일·이름은 넘기지 않는다
// 마지막 정리 시각 = 되돌리지 않은 정리 기록 중 가장 최근 것(없으면 null)
function openProfile() {
  const stored = currentStored();
  const done = (Array.isArray(stored.history) ? stored.history : []).filter(
    (entry) => entry && !entry.undoneAt && Number.isFinite(entry.at),
  );
  const info = {
    syncing: lastTree?.roots?.bar?.syncing === true,
    bookmarkCount: lastTree?.bookmarks?.length ?? 0,
    folderCount: lastTree?.folders?.length ?? 0,
    lastOrganizedAt: done.length > 0 ? Math.max(...done.map((entry) => entry.at)) : null,
    appearance: stored.appearance,
    photos: lastPhotos,
  };
  showProfile(info, actions);
}

function makeHeaderButton(text, iconName, extraClass, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = extraClass === "btn--icon" ? "btn btn--icon" : `btn btn--pill ${extraClass}`.trim();
  if (iconName) button.appendChild(icon(iconName, extraClass === "btn--icon" ? 20 : 16));
  if (text) button.appendChild(document.createTextNode(text));
  if (onClick) button.addEventListener("click", onClick);
  return button;
}

// 마지막으로 읽은 stored를 보관해 둔다 (버튼 핸들러에서 쓴다)
let lastStored = null;

// 올린 사진 두 개. 최대 약 4MB라 매번 읽지 않고, 시작할 때와 사진 키(profilePhoto·wallpaperPhoto)가 바뀔 때만 다시 읽는다 (F18-13)
// photosVersion은 사진 키가 바뀔 때마다 올라가고, loadedPhotosVersion은 마지막으로 읽은 때의 값이다. 둘이 다르면 다시 읽어야 한다
let lastPhotos = { profilePhoto: null, wallpaperPhoto: null };
let photosVersion = 0;
let loadedPhotosVersion = -1;

function currentStored() {
  return lastStored ?? {};
}

// "새로"로 보이는 북마크 ID = newBookmarks에서 handledNew('그대로 두기')를 뺀 것 (data-structure.txt 10번)
// 크롬에서 이미 지워진 북마크는 세지 않는다
function newBookmarkIds(bookmarks, stored) {
  const handled = new Set((Array.isArray(stored?.handledNew) ? stored.handledNew : []).map(String));
  const alive = new Set(bookmarks.map((bookmark) => String(bookmark.id)));
  const ids = new Set();
  for (const id of Array.isArray(stored?.newBookmarks) ? stored.newBookmarks : []) {
    const key = String(id);
    if (alive.has(key) && !handled.has(key)) ids.add(key);
  }
  return ids;
}

// 새 북마크 정리 창을 연다 (F10-04). 창에 넘기는 값은 file-structure.md 12번(명세 v20)의 형태다
function openNewOrganize() {
  const stored = currentStored();
  const ids = newBookmarkIds(lastTree.bookmarks, stored);
  if (ids.size === 0) {
    // 정리할 새 북마크가 없을 때의 안내 (P2 계획 D5 제안 문구)
    showToast("정리할 새 북마크가 없어요");
    return;
  }
  const newBookmarks = lastTree.bookmarks.filter((bookmark) => ids.has(String(bookmark.id)));
  const suggestions = safeCall(() => suggestForNew(newBookmarks, lastTree.folders, categories), []);
  const folderOf = new Map(suggestions.map((suggestion) => [String(suggestion.bookmarkId), suggestion.folderId ?? null]));
  const plan = {
    type: "new",
    items: newBookmarks.map((bookmark) => ({ bookmark, folderId: folderOf.get(String(bookmark.id)) ?? null })),
    folders: lastTree.folders,
    newFolders: safeCall(() => suggestNewFolders(lastTree, stored, categories), []),
  };
  showOrganizeDialog(plan, actions);
}

// ----- #web-search -----
// 검색창은 한 번만 만든다. 북마크가 바뀌어 다시 그릴 때 검색창을 새로 만들면 입력 중이던 글자가 지워진다.
function renderWebSearch() {
  const section = document.getElementById("web-search");
  if (!section) return;

  // 시계와 날짜는 매번 갱신해도 되지만, 검색창(form)이 이미 있으면 그대로 둔다
  // 시계는 날짜 위에 둔다 (시안). 날씨와 인사말은 두지 않는다
  let clock = section.querySelector(".clock");
  if (!clock) {
    clock = document.createElement("time");
    clock.className = "clock";
    section.prepend(clock);
  }
  let date = section.querySelector(".date");
  if (!date) {
    date = document.createElement("div");
    date.className = "date";
    section.appendChild(date);
  }
  updateClock();
  startClockTimer();

  if (section.querySelector(".search-box")) return; // 검색창이 이미 있으면 다시 만들지 않는다

  // 검색창과 그 아래 "북마크에 있어요" 패널을 한 묶음에 둔다. 패널은 묶음 기준으로 겹쳐 떠서 아래 칸을 밀어내지 않는다
  const wrap = document.createElement("div");
  wrap.className = "search-wrap";

  const form = document.createElement("form");
  form.className = "search-box";
  form.setAttribute("role", "search");
  form.appendChild(icon("search", 20));
  const input = document.createElement("input");
  input.type = "search";
  input.name = "q";
  input.placeholder = "웹 검색 · 내 북마크도 함께 찾아요";
  input.setAttribute("aria-label", "웹 검색, 내 북마크도 함께 찾아요");
  input.autocomplete = "off";
  // 자동 포커스는 주지 않는다 (F11-03)
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-expanded", "false");
  input.setAttribute("aria-controls", SEARCH_LISTBOX_ID);
  form.appendChild(input);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    // 고른 북마크 줄이 있으면 keydown에서 이미 열었다. 여기는 웹 검색만 한다 (F11-01·02·05)
    submitWebSearch(input.value);
  });

  const panel = document.createElement("div");
  panel.className = "search-panel hidden";
  panel.id = SEARCH_PANEL_ID;
  // 패널 안을 누를 때 검색창의 blur로 패널이 먼저 닫히면 클릭이 안 된다. 기본 동작(포커스 옮기기)을 막는다
  panel.addEventListener("mousedown", (event) => event.preventDefault());

  input.addEventListener("input", () => {
    searchPanel.query = input.value;
    searchPanel.expanded = false;
    searchPanel.active = -1;
    updateSearchPanel();
  });
  input.addEventListener("keydown", onSearchKeydown);
  // 글자가 남은 검색창으로 포커스가 돌아오면 같은 검색어로 패널을 다시 연다
  // (검색창을 다시 누름, Tab으로 돌아옴, 패널 줄의 우클릭 메뉴가 닫히며 포커스를 돌려줌). 새 탭을 열 때 자동 포커스는 주지 않는다 (F11-03)
  input.addEventListener("focus", () => {
    if (searchPanel.open) return; // 열려 있으면 다시 그리지 않는다 (drawSearchPanel이 포커스를 돌려놓을 때의 되부름 막기)
    searchPanel.query = input.value;
    if (searchPanel.query.trim().length < SEARCH_MIN_CHARS) return;
    searchPanel.expanded = false;
    searchPanel.active = -1;
    updateSearchPanel();
  });
  // 검색창 밖을 누르면 닫는다. Tab으로 패널의 버튼에 가는 것은 닫지 않는다
  input.addEventListener("blur", (event) => {
    if (panel.contains(event.relatedTarget)) return;
    closeSearchPanel();
  });
  panel.addEventListener("focusout", (event) => {
    if (event.relatedTarget === input || panel.contains(event.relatedTarget)) return;
    closeSearchPanel();
  });
  panel.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    // 패널이 열려 있는 동안 검색창으로 먼저 돌려놓고 닫는다. 닫은 뒤에 돌려놓으면 focus 처리가 패널을 다시 연다
    input.focus();
    closeSearchPanel();
  });

  wrap.append(form, panel);
  section.appendChild(wrap);

  // 창 크기가 바뀌면 열린 패널의 최대 높이를 다시 정한다 (독 위까지)
  window.addEventListener("resize", () => {
    if (searchPanel.open) fitSearchPanelHeight(panel);
  });
}

// ----- 웹 검색창 아래 "북마크에 있어요" 패널 (F14) -----
// 처음에 보여 줄 북마크 줄 수. 더 있으면 [북마크 N개 더 보기]로 패널 안에서 모두 펼친다
const SEARCH_PANEL_LIMIT = 4;
// 이 글자 수(앞뒤 공백 뺀) 이상일 때 찾는다
const SEARCH_MIN_CHARS = 1;
const SEARCH_PANEL_ID = "web-search-panel";
const SEARCH_LISTBOX_ID = "web-search-listbox";
const SEARCH_OPTION_ID = "web-search-option-";

// 패널의 상태. 검색창 글자(query), 일치한 북마크(hits), 펼침(expanded), 고른 줄(active, -1이면 "웹에서 검색" 줄), 열림(open)
const searchPanel = { query: "", hits: [], expanded: false, active: -1, open: false };

function searchElements() {
  const input = document.querySelector("#web-search .search-box input");
  const panel = document.getElementById(SEARCH_PANEL_ID);
  return input && panel ? { input, panel } : null;
}

// 지금 보이는 북마크 줄 수 (펼치기 전에는 최대 SEARCH_PANEL_LIMIT)
function visibleHitCount() {
  return searchPanel.expanded ? searchPanel.hits.length : Math.min(SEARCH_PANEL_LIMIT, searchPanel.hits.length);
}

// 검색어로 북마크를 다시 찾고 패널을 그린다
// - 입력이 비거나 공백뿐이면 닫는다 (F14-06)
// - 일치하는 북마크가 없으면 패널을 띄우지 않는다. 웹 검색은 그대로 (F14-05)
function updateSearchPanel() {
  const keyword = searchPanel.query.trim();
  if (keyword.length < SEARCH_MIN_CHARS) {
    closeSearchPanel();
    return;
  }
  searchPanel.hits = rankBookmarkHits(keyword, searchPool);
  if (searchPanel.hits.length === 0) {
    closeSearchPanel();
    return;
  }
  drawSearchPanel();
}

// renderAll이 부른다. 패널이 열려 있으면 같은 검색어로 결과를 다시 찾는다(고른 줄은 초기화). 닫혀 있으면 아무것도 하지 않는다
function refreshSearchPanel() {
  if (!searchPanel.open) return;
  searchPanel.active = -1;
  updateSearchPanel();
}

function closeSearchPanel() {
  searchPanel.open = false;
  searchPanel.active = -1;
  // 패널이 길어서 숨겼던 독을 바로 다시 보여 준다
  document.body.classList.remove(SEARCH_PANEL_TALL_CLASS);
  const elements = searchElements();
  if (!elements) return;
  elements.panel.classList.add("hidden");
  elements.panel.replaceChildren();
  elements.input.setAttribute("aria-expanded", "false");
  elements.input.removeAttribute("aria-activedescendant");
}

// 패널을 처음부터 다시 그린다: 맨 위 개수 줄 → 북마크 줄(최대 4개 또는 모두) → [더 보기] → "웹에서 검색" 줄
function drawSearchPanel(enteringFrom = -1) {
  const elements = searchElements();
  if (!elements) return;
  const { input, panel } = elements;
  const keyword = searchPanel.query.trim();
  const total = searchPanel.hits.length;
  const shown = visibleHitCount();

  const head = document.createElement("div");
  head.className = "search-panel__head";
  head.appendChild(icon("check", 16));
  const headText = document.createElement("span");
  headText.textContent = `북마크에 있어요 · ${total}개`;
  head.appendChild(headText);

  const list = document.createElement("div");
  list.className = "search-panel__list";
  list.id = SEARCH_LISTBOX_ID;
  list.setAttribute("role", "listbox");
  list.setAttribute("aria-label", "일치하는 북마크");
  for (let index = 0; index < shown; index += 1) {
    const row = renderSearchPanelRow(searchPanel.hits[index], index, keyword);
    // 펼칠 때 새로 보이는 줄에만 짧은 효과를 준다 (움직임 줄이기 설정이면 newtab.css가 끈다)
    if (enteringFrom >= 0 && index >= enteringFrom) row.classList.add("search-panel__row--enter");
    list.appendChild(row);
  }

  const parts = [head, list];
  if (shown < total) {
    const more = document.createElement("button");
    more.type = "button";
    more.className = "search-panel__more";
    more.textContent = `북마크 ${total - shown}개 더 보기`;
    more.addEventListener("click", () => {
      const from = visibleHitCount();
      searchPanel.expanded = true;
      drawSearchPanel(from);
    });
    parts.push(more);
  }

  const web = document.createElement("button");
  web.type = "button";
  web.className = "search-panel__web";
  web.appendChild(icon("search", 16));
  const webText = document.createElement("span");
  webText.className = "search-panel__web-text";
  webText.textContent = `'${keyword}' 웹에서 검색`;
  const enter = document.createElement("kbd");
  enter.className = "search-panel__key";
  enter.textContent = "Enter";
  web.append(webText, enter);
  web.addEventListener("click", () => submitWebSearch(input.value));
  parts.push(web);

  // 포커스가 패널 안([더 보기], "웹에서 검색" 줄)에 있으면 다시 그릴 때 그 버튼이 사라져 포커스를 잃는다
  // 먼저 검색창으로 돌려놓아 다시 그린 뒤에도 ↓·↑·Esc가 동작하게 한다. 패널이 열려 있는 동안이라 focus 처리는 다시 그리지 않는다
  if (panel.contains(document.activeElement)) {
    searchPanel.open = true;
    input.focus({ preventScroll: true });
  }
  panel.replaceChildren(...parts);
  panel.classList.remove("hidden");
  searchPanel.open = true;
  input.setAttribute("aria-expanded", "true");
  fitSearchPanelHeight(panel);
  applySearchActive();
}

// 독 위로 남길 틈과, 독이 없을 때 화면 맨 아래에서 띄울 거리(독과 같은 80px, 크롬 띠 56px를 피한다. newtab.css #dock의 bottom)
const SEARCH_PANEL_DOCK_GAP = 12;
const SEARCH_PANEL_BOTTOM_SPACE = 80;
// 이보다 낮게 줄이지 않는다. 창이 아주 낮을 때만 독과 겹칠 수 있고, 겹치는 곳은 독이 위에서 클릭을 받는다
const SEARCH_PANEL_MIN_HEIGHT = 160;
// 독 위까지의 공간에 이만큼의 북마크 줄(+ 머리줄·[더 보기]·"웹에서 검색" 줄)이 들어가지 않으면 패널이 열려 있는 동안 독을 숨긴다
const SEARCH_PANEL_SURE_ROWS = 3;
// 독을 숨기는 body 클래스 (newtab.css가 #dock을 숨긴다)
const SEARCH_PANEL_TALL_CLASS = "is-search-panel-tall";

// 패널의 최대 높이를 정한다. 아래 경계는 두 경우로 나눈다
// - 넉넉함: 독 위 12px까지에 머리줄 + 북마크 3줄(적으면 그 개수) + [더 보기] + "웹에서 검색" 줄이 들어가면 독 위에서 멈춘다. 독은 보이고 누를 수 있다
// - 좁음: 들어가지 않으면 패널이 열려 있는 동안만 독을 숨기고, 아래 경계를 화면 맨 아래 80px 위(독과 같은 바닥 여백)까지 늘린다
// 어느 쪽이든 최대 높이 = min(화면 높이의 절반, 아래 경계 - 패널 위 끝), 최소 160px. 북마크 목록만 줄어든다
function fitSearchPanelHeight(panel) {
  const top = panel.getBoundingClientRect().top;
  const half = window.innerHeight * 0.5;
  const floorBottom = window.innerHeight - SEARCH_PANEL_BOTTOM_SPACE;

  // 독 자리: 독을 숨겨도(visibility) 자리는 그대로라 같은 값을 잰다. 독이 없거나 화면 밖이면 바닥 여백만 쓴다
  const dock = document.getElementById("dock");
  const dockRect = dock?.getBoundingClientRect();
  const hasDock = Boolean(dockRect && dockRect.height > 0 && dockRect.top < window.innerHeight);

  let tall = false;
  if (hasDock) {
    const dockRoom = Math.min(half, dockRect.top - SEARCH_PANEL_DOCK_GAP - top);
    tall = dockRoom < searchPanelNeededHeight(panel) && Math.min(half, floorBottom - top) > dockRoom;
  }
  const bottom = hasDock && !tall ? dockRect.top - SEARCH_PANEL_DOCK_GAP : floorBottom;
  const room = Math.min(half, bottom - top);
  panel.style.maxHeight = `${Math.floor(Math.max(SEARCH_PANEL_MIN_HEIGHT, room))}px`;

  document.body.classList.toggle(SEARCH_PANEL_TALL_CLASS, tall);
  // 숨긴 독 안에 포커스가 있었으면 검색창으로 돌린다 (패널이 열려 있는 동안이라 focus 처리는 다시 그리지 않는다)
  if (tall && dock.contains(document.activeElement)) {
    document.querySelector("#web-search .search-box input")?.focus({ preventScroll: true });
  }
}

// 머리줄 + 북마크 줄 SEARCH_PANEL_SURE_ROWS개 + [더 보기] + "웹에서 검색" 줄을 줄이지 않고 보여 줄 패널 높이. 실제로 그려진 줄의 높이로 잰다
function searchPanelNeededHeight(panel) {
  const list = panel.querySelector(".search-panel__list");
  if (!list) return 0;
  // 최대 높이를 잠깐 풀어 줄어들지 않은 높이를 잰다 (부르는 쪽이 바로 다시 정한다)
  panel.style.maxHeight = "none";
  const rows = [...list.children].slice(0, SEARCH_PANEL_SURE_ROWS);
  const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
  const rowsHeight = rows.reduce((sum, row) => sum + row.getBoundingClientRect().height, 0) + gap * Math.max(0, rows.length - 1);
  return panel.getBoundingClientRect().height - list.getBoundingClientRect().height + rowsHeight;
}

// 고른 줄 표시(aria-selected, 강조)와 aria-activedescendant를 searchPanel.active대로 맞춘다
function applySearchActive() {
  const elements = searchElements();
  if (!elements) return;
  const { input, panel } = elements;
  const rows = panel.querySelectorAll(".search-panel__row");
  rows.forEach((row, index) => {
    const selected = index === searchPanel.active;
    row.setAttribute("aria-selected", String(selected));
    row.classList.toggle("is-active", selected);
    if (selected) row.scrollIntoView({ block: "nearest" });
  });
  // 북마크 줄을 고르지 않은 동안에는 "웹에서 검색" 줄이 강조된다 (Enter = 웹 검색)
  panel.querySelector(".search-panel__web")?.classList.toggle("is-active", searchPanel.active < 0);
  if (searchPanel.active >= 0) input.setAttribute("aria-activedescendant", `${SEARCH_OPTION_ID}${searchPanel.active}`);
  else input.removeAttribute("aria-activedescendant");
}

// 검색창의 키: ↓·↑로 북마크 줄 고르기, 고른 줄에서 Enter로 열기, Esc로 패널만 닫기
function onSearchKeydown(event) {
  // 한글 조합 중에는 가로채지 않는다. 가로채면 조합 중인 마지막 글자가 사라진다
  if (event.isComposing || event.keyCode === 229) return;
  if (!searchPanel.open) return;

  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const count = visibleHitCount();
    if (count === 0) return;
    // -1("웹에서 검색" 줄) → 0 → … → 마지막 줄 → -1 → 0 순으로 돈다. ↑는 거꾸로
    const step = event.key === "ArrowDown" ? 1 : -1;
    const next = searchPanel.active + step;
    searchPanel.active = next >= count ? -1 : next < -1 ? count - 1 : next;
    applySearchActive();
    return;
  }

  if (event.key === "Enter" && searchPanel.active >= 0) {
    event.preventDefault();
    const bookmark = searchPanel.hits[searchPanel.active];
    closeSearchPanel();
    if (bookmark) openWithNotice(bookmark);
    return;
  }

  if (event.key === "Escape") {
    // type="search"는 Esc에 글자를 지운다. 패널이 열려 있을 때는 패널만 닫고 글자는 둔다
    event.preventDefault();
    closeSearchPanel();
  }
}

// 웹 검색 (F11-01·02·05). 주소처럼 보이면 그 주소로, 아니면 기본 검색엔진으로. 빈 입력이면 아무것도 하지 않는다
function submitWebSearch(value) {
  const text = String(value ?? "").trim();
  if (text === "") return;
  closeSearchPanel();
  runWebSearch(text).catch((error) => {
    console.warn("웹 검색을 하지 못했어요", error);
    showToast("웹 검색을 하지 못했어요");
  });
}

// 패널의 북마크 줄: 사이트 아이콘, 제목(찾은 글자 강조), 주소, 들어 있는 폴더 이름 (F14-03)
// 누르면 그 페이지를 연다. 연 시각은 openBookmark가 기록한다 (F14-04)
function renderSearchPanelRow(bookmark, index, keyword) {
  const row = document.createElement("div");
  row.className = "list__row search-panel__row";
  row.id = `${SEARCH_OPTION_ID}${index}`;
  row.setAttribute("role", "option");
  row.setAttribute("aria-selected", "false");
  row.appendChild(appIcon(bookmark, 36));

  const text = document.createElement("div");
  text.className = "list__text";
  const title = document.createElement("span");
  title.className = "title";
  title.append(...highlightText(bookmark.title || bookmark.url || "", keyword));
  const meta = document.createElement("span");
  meta.className = "meta";
  meta.textContent = shortHost(bookmark.url);
  text.append(title, meta);
  row.appendChild(text);

  if (bookmark.folderTitle) {
    const folder = document.createElement("span");
    folder.className = "search-result__folder";
    folder.textContent = bookmark.folderTitle;
    row.appendChild(folder);
  }

  row.addEventListener("click", () => {
    closeSearchPanel();
    openWithNotice(bookmark);
  });
  // 패널은 모든 북마크처럼 팝업 밖이라 container 없음 (F14-07). 끌기 손잡이는 붙이지 않음 (F17-04)
  row.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    showContextMenu(bookmark, { x: event.clientX, y: event.clientY });
  });
  return row;
}

// 글자에서 찾은 부분을 <mark>로 감싼 노드 목록을 돌려준다. 제목은 텍스트 노드로만 넣는다 (innerHTML 금지)
// 소문자로 바꾸면 길이가 달라지는 글자가 있으면 위치가 어긋나므로 강조하지 않는다
function highlightText(value, keyword) {
  const lower = value.toLowerCase();
  const needle = keyword.toLowerCase();
  if (needle === "" || lower.length !== value.length) return [document.createTextNode(value)];
  const nodes = [];
  let from = 0;
  let at = lower.indexOf(needle, from);
  while (at !== -1) {
    if (at > from) nodes.push(document.createTextNode(value.slice(from, at)));
    const mark = document.createElement("mark");
    mark.textContent = value.slice(at, at + needle.length);
    nodes.push(mark);
    from = at + needle.length;
    at = lower.indexOf(needle, from);
  }
  if (from < value.length) nodes.push(document.createTextNode(value.slice(from)));
  return nodes;
}

function formatToday(now = new Date()) {
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  return `${now.getMonth() + 1}월 ${now.getDate()}일 ${days[now.getDay()]}요일`;
}

// 시계: 24시간제 "23:33" 형태. 분 단위로만 바꾼다. 자정은 "00:00"이 되도록 h23을 쓴다
// Intl.DateTimeFormat은 timeZone을 생략하면 만들 때의 시간대를 그대로 저장한다. 새 탭이 열려 있는 동안
// 시스템 시간대가 바뀌어도 맞게 보이도록, 갱신할 때마다 새로 만든다
function makeClockFormat() {
  return new Intl.DateTimeFormat("ko-KR", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
}
let clockTimer = null;

// 시계와 날짜 글자만 바꾼다. 요소를 새로 만들지 않아서 입력 중인 검색창과 끌기(F17-10)를 건드리지 않는다
// 자정이 지나면 날짜도 함께 바뀐다
// 시계 글자, dateTime, 날짜는 모두 같은 now와 현재 시간대로 만든다
function updateClock() {
  const clock = document.querySelector("#web-search .clock");
  const date = document.querySelector("#web-search .date");
  if (!clock || !date) return;
  const now = new Date();
  clock.textContent = makeClockFormat().format(now);
  // 스크린 리더가 읽을 수 있는 24시간 표기 (예: 15:42)
  clock.dateTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  date.textContent = formatToday(now);
}

// 다음 분이 시작될 때마다 시계를 바꾼다. 몇 번을 불러도 타이머는 하나다
function startClockTimer() {
  if (clockTimer !== null) return;
  const schedule = () => {
    // 다음 분 0초에서 조금 지난 뒤에 맞춘다
    const wait = 60000 - (Date.now() % 60000) + 50;
    clockTimer = setTimeout(() => {
      updateClock();
      schedule();
    }, wait);
  };
  schedule();
  // 뒤에 있던 탭은 타이머가 늦게 돌 수 있어서, 다시 보이면 바로 맞춘다
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) updateClock();
  });
}

// ----- #all-bookmarks -----
// 북마크 검색(F14, 웹 검색창 아래 패널)이 찾는 북마크 목록. 다시 그릴 때마다 최신 목록으로 바꾼다
let searchPool = [];

// 모든 북마크를 펼쳤는지. 새 탭을 열 때마다 접힌 채(최근 2줄만) 시작하고, 저장하지 않는다.
// 다시 그려도(renderAll) 그 탭 안에서는 사용자가 펼쳐 둔 상태를 지킨다. 몇 칸을 숨길지는 newtab.css가 폭마다 정한다
let allExpanded = false;

// 움직임 줄이기 설정이면 부드럽게 내려가지 않고 바로 간다
function scrollBehavior() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

// 모든 북마크는 최근 저장한 것부터 보인다. 받은 배열은 독·내 폴더·잊고 있던 북마크도 쓰므로 복사해서 정렬한다
// dateAdded가 없거나 숫자가 아니면 맨 뒤로 보내고, 같으면 원래(트리) 순서를 지킨다(sort는 안정 정렬)
function sortNewestFirst(bookmarks) {
  return [...bookmarks].sort((a, b) => {
    const aValid = Number.isFinite(a?.dateAdded);
    const bValid = Number.isFinite(b?.dateAdded);
    if (aValid && bValid) return b.dateAdded - a.dateAdded;
    if (aValid) return -1;
    if (bValid) return 1;
    return 0;
  });
}

function renderAllBookmarks(bookmarks, stored) {
  const section = document.getElementById("all-bookmarks");
  if (!section) return;
  const sorted = sortNewestFirst(bookmarks);
  searchPool = sorted;

  // 제목·격자·버튼은 한 번만 만들고, 다시 그릴 때는 격자 안만 바꾼다
  if (!section.querySelector(".bookmark-grid")) buildAllBookmarks(section);

  const grid = section.querySelector(".bookmark-grid");
  grid.replaceChildren();
  // 새로 저장된 북마크에는 "새로" 표시를 붙인다 (F10-01). 정리하거나 '그대로 두기'로 두면 빠진다 (F10-05)
  const newIds = newBookmarkIds(bookmarks, stored);
  for (const bookmark of sorted) {
    grid.appendChild(renderBookmarkTile(bookmark, newIds.has(String(bookmark.id))));
  }
  applyAllExpanded(section);

  // 북마크가 하나도 없으면 안내 문구를 보인다 (F01-05)
  section.querySelector(".all-empty")?.classList.toggle("hidden", sorted.length > 0);
}

// #all-bookmarks 안의 고정 부분: 제목, 북마크 격자, [모든 북마크 살펴보기], 북마크가 없을 때의 안내
// 북마크 검색은 위쪽 웹 검색창 하나로 합쳐서(11/28 변경) 이 영역에는 검색창을 두지 않는다
function buildAllBookmarks(section) {
  section.replaceChildren();

  const head = document.createElement("div");
  head.className = "section-head";
  const headText = document.createElement("div");
  const title = document.createElement("div");
  title.className = "title";
  title.textContent = "모든 북마크";
  const desc = document.createElement("div");
  desc.className = "desc";
  desc.textContent = "폴더에 넣지 않은 북마크도 잊지 않게 보여드려요";
  headText.append(title, desc);
  head.append(headText);
  section.append(head);

  const grid = document.createElement("div");
  grid.className = "bookmark-grid is-collapsed";
  section.append(grid);

  // [모든 북마크 살펴보기] / [접기]. 격자 바로 뒤에 둔다: 숨는 칸이 없으면 newtab.css가 격자를 보고(+ 선택자) 이 칸을 숨긴다
  const more = document.createElement("div");
  more.className = "all-more";
  const moreBtn = document.createElement("button");
  moreBtn.type = "button";
  moreBtn.className = "btn btn--ghost all-more__btn";
  moreBtn.addEventListener("click", () => {
    setAllExpanded(!allExpanded);
    // 접으면 격자가 짧아지므로, 모든 북마크의 제목이 화면 위로 지나갔으면 그 자리로 올라간다
    if (!allExpanded && section.getBoundingClientRect().top < 0) {
      section.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    }
  });
  more.append(moreBtn);
  section.append(more);

  // 북마크가 없으면 보이는 안내 문구 (F01-05)
  const empty = document.createElement("p");
  empty.className = "empty-note all-empty hidden";
  empty.textContent = "아직 북마크가 없어요. 주소창의 별 버튼으로 저장해 보세요";
  section.append(empty);
}

// 펼침 상태를 바꾸고 격자와 버튼을 맞춘다
function setAllExpanded(expanded) {
  allExpanded = expanded;
  const section = document.getElementById("all-bookmarks");
  if (section) applyAllExpanded(section);
}

// 격자의 접힘 클래스와 버튼 문구를 allExpanded대로 맞춘다. 격자를 새로 만들었어도 그릴 때마다 다시 맞추므로 깨지지 않는다
function applyAllExpanded(section) {
  const grid = section.querySelector(".bookmark-grid");
  const button = section.querySelector(".all-more__btn");
  if (!grid || !button) return;
  grid.classList.toggle("is-collapsed", !allExpanded);
  button.setAttribute("aria-expanded", String(allExpanded));
  const label = document.createElement("span");
  label.textContent = allExpanded ? "접기" : `모든 북마크 살펴보기 (${searchPool.length}개)`;
  // 아래 화살표(접혀 있을 때) / 위 화살표(펼쳤을 때). 오른쪽 화살표(chevron)를 newtab.css가 돌린다
  button.replaceChildren(label, icon("chevron", 16));
}

// F02-05: javascript: 북마크는 열지 않고(openBookmark가 false를 돌려준다) 안내를 띄운다
// 북마크를 여는 곳(모든 북마크, 독, 웹 검색창 아래 패널)은 이 함수를 쓴다
async function openWithNotice(bookmark) {
  const opened = await openBookmark(bookmark);
  if (opened === false) showToast("이 북마크는 새 탭에서 실행할 수 없어요");
}

// 모든 북마크의 앱 한 칸. 앱 버튼 옆에 끌기 손잡이를 붙이므로 칸(div)으로 감싼다 (F17-01)
// 손잡이는 버튼 안에 넣지 않는다: 버튼 안의 요소는 크롬에서 끌기를 시작하지 못한다
function renderBookmarkTile(bookmark, isNew = false) {
  const cell = document.createElement("div");
  cell.className = "bookmark-cell";
  cell.appendChild(renderBookmarkButton(bookmark, isNew));
  // 관리자가 정한 북마크에는 손잡이를 붙이지 않는다 (F17-04는 makeDraggable이 본다)
  makeDraggable(cell, bookmark);
  return cell;
}

function renderBookmarkButton(bookmark, isNew) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "bookmark";
  if (isNew) {
    const badge = document.createElement("span");
    badge.className = "badge-new bookmark__new";
    badge.textContent = "new"; // 팀 합의로 영문 표시 (명세 F10-01의 "새로" 표시)
    button.appendChild(badge);
  }
  button.appendChild(appIcon(bookmark, 56));
  const name = document.createElement("span");
  name.className = "bookmark__name";
  name.textContent = bookmark.title || bookmark.url || "";
  const url = document.createElement("span");
  url.className = "bookmark__url";
  url.textContent = shortHost(bookmark.url);
  button.append(name, url);
  button.addEventListener("click", () => openWithNotice(bookmark));
  button.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    // 메뉴를 누른 자리에 띄운다 (N41 { x, y }). 모든 북마크는 팝업 밖이라 container는 넘기지 않는다 (document.body)
    showContextMenu(bookmark, { x: event.clientX, y: event.clientY });
  });
  return button;
}

function shortHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url || "";
  }
}

// ----- #dock (고정됨) -----
function renderDock(bookmarks, stored) {
  const dock = document.getElementById("dock");
  if (!dock) return;
  dock.replaceChildren();

  const pinnedIds = Array.isArray(stored?.pinned) ? stored.pinned : [];
  const byId = new Map(bookmarks.map((b) => [String(b.id), b]));
  const pinned = pinnedIds.map((id) => byId.get(String(id))).filter(Boolean);

  for (const bookmark of pinned) {
    const label = bookmark.title || bookmark.url || "";
    // 앱 하나와 [고정 해제] 버튼을 한 칸에 묶는다. 해제 버튼은 마우스를 올리거나 키보드로 가면 보인다 (F08-04)
    const slot = document.createElement("div");
    slot.className = "dock__slot";

    const item = document.createElement("button");
    item.type = "button";
    item.className = "dock__item";
    item.setAttribute("aria-label", `${label} 열기`);
    item.title = label;
    item.appendChild(appIcon(bookmark, 56)); // 칸 크기는 newtab.css의 --dock-size가 정하고, 아이콘은 칸을 가득 채운다
    item.addEventListener("click", () => openWithNotice(bookmark));

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "dock__remove";
    remove.setAttribute("aria-label", `${label} 고정 해제`);
    remove.appendChild(icon("close", 12));
    // 독은 저장이 바뀌면 render.js가 알림을 받아 다시 그린다. 여기서는 unpin만 부른다
    remove.addEventListener("click", () => {
      unpin(bookmark.id).catch((error) => {
        console.warn("고정을 해제하지 못했어요", error);
        showToast("고정을 해제하지 못했어요");
      });
    });

    slot.append(item, remove);
    dock.appendChild(slot);
  }

  // 10개가 되면 [+]를 숨긴다 (F09-06). 비어 있어도 [+]는 보여서 첫 고정을 할 수 있다 (시안)
  if (pinned.length < DOCK_MAX) {
    if (pinned.length > 0) {
      const divider = document.createElement("span");
      divider.className = "dock__divider";
      dock.appendChild(divider);
    }
    const add = document.createElement("button");
    add.type = "button";
    add.className = "dock__item dock__add";
    add.setAttribute("aria-label", "고정 북마크 추가");
    add.appendChild(icon("plus", 20));
    add.addEventListener("click", openDockPicker);
    dock.appendChild(add);
  }
}

// 독의 [+]: 고정할 북마크 고르기 창을 연다 (F09-06). 폴더 안의 북마크까지 고를 수 있다
// 이미 고정한 북마크와 javascript: 북마크는 뺀다. 남은 자리까지만 고르게 한다 (F08-06)
function openDockPicker() {
  const pinnedNow = new Set((Array.isArray(currentStored().pinned) ? currentStored().pinned : []).map(String));
  const candidates = (lastTree?.bookmarks ?? []).filter(
    (bookmark) => !pinnedNow.has(String(bookmark.id)) && !isScriptUrl(bookmark.url),
  );
  showPinPicker(candidates, {
    max: Math.max(0, DOCK_MAX - pinnedNow.size),
    limitMessage: "고정은 10개까지 할 수 있어요",
  });
}

function isScriptUrl(url) {
  return typeof url === "string" && url.trim().toLowerCase().startsWith("javascript:");
}

// ----- 시작과 다시 그리기 -----

// 알림이 몰려 와도 한 번만 다시 그린다. 정리 중에는 북마크가 하나씩 옮겨질 때마다 알림이 오므로
// 100ms 동안 모아서 한 번만 읽는다 (알림 수십 번이 몇 번으로 줄어든다)
function scheduleRerender() {
  if (rerenderTimer !== null) return;
  rerenderTimer = setTimeout(() => {
    rerenderTimer = null;
    // F17-10: 앱을 끄는 동안에는 다시 그리지 않는다. 격자를 비우면 끄던 칸이 사라져 끌기가 끊긴다
    // dnd.js가 끄는 동안 <html>에 is-dragging을 붙이고, 끝나면 "dnd:end"를 보낸다. 그때 한 번 그린다
    if (document.documentElement.classList.contains("is-dragging")) {
      rerenderAfterDrag = true;
      return;
    }
    refresh().catch((error) => console.warn("다시 그리기 실패", error));
  }, RERENDER_DELAY_MS);
}

// 끄는 동안 미뤄 둔 다시 그리기가 있는지 (F17-10)
let rerenderAfterDrag = false;

// 크롬 북마크와 저장 항목을 다시 읽어 화면을 그린다
async function refresh() {
  const seq = ++refreshSeq;
  const photosAt = photosVersion;
  const needPhotos = loadedPhotosVersion !== photosAt;
  const [tree, stored, photos] = await Promise.all([
    loadTree(),
    load(),
    needPhotos
      ? loadPhotos().catch((error) => {
          console.warn("사진을 읽지 못했어요", error);
          return null;
        })
      : null,
  ]);
  // 읽는 동안 더 나중에 시작한 읽기가 있으면, 이 결과는 낡았으니 그리지 않는다
  if (seq !== refreshSeq) return;
  lastStored = stored;
  if (photos) {
    lastPhotos = photos;
    loadedPhotosVersion = photosAt;
  }
  // 꾸미기를 먼저 적용하고 그린다. 같은 값이면 아무것도 바뀌지 않는다
  applyAppearance(stored.appearance, lastPhotos);
  // 저장 항목에서 사라진 북마크 ID를 정리한다 (실패해도 화면은 그린다)
  try {
    await cleanupMissing(tree);
  } catch (error) {
    console.warn("저장 항목 정리 실패", error);
  }
  // 정리하는 동안에도 더 나중의 읽기가 시작됐을 수 있다
  if (seq !== refreshSeq) return;
  // 읽는 사이에 끌기가 시작됐으면 그리지 않고 끌기가 끝난 뒤로 미룬다 (F17-10)
  if (document.documentElement.classList.contains("is-dragging")) {
    rerenderAfterDrag = true;
    return;
  }
  renderAll(tree, stored);
}

// 크롬 북마크 알림 → 다시 그린다 (F01-02). 새로고침이 필요 없다
function registerListeners() {
  chrome.bookmarks.onCreated.addListener((id, node) => {
    // 폴더 밖에 새로 저장된 북마크는 서비스 워커가 기록하지만, 새 탭이 열려 있으면 바로 반영한다
    scheduleRerender();
  });
  chrome.bookmarks.onChanged.addListener(() => scheduleRerender());
  chrome.bookmarks.onRemoved.addListener(() => scheduleRerender());
  // 직접 옮김 기록(manualMoves)은 서비스 워커(background.js)만 한다. 새 탭은 화면만 다시 그린다
  chrome.bookmarks.onMoved.addListener(() => scheduleRerender());
  // 서비스 워커가 저장 항목을 바꾸면(새 북마크·직접 옮김) 새 탭이 알아챈다
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local") return;
    // 북마크바 최신화 예약 표시(bookmarks.js의 내부 키)만 바뀌었으면 다시 그리지 않는다
    if (Object.keys(changes).every((key) => key === "barTouchPending")) return;
    // 사진이 바뀐 때만 사진을 다시 읽는다. 꾸미기(appearance)가 바뀐 것은 refresh가 load()로 함께 읽는다
    if (changes.profilePhoto || changes.wallpaperPhoto) photosVersion += 1;
    scheduleRerender();
  });
  // F17-10: 끌기가 끝나면, 끄는 동안 미룬 다시 그리기를 한 번 한다
  document.addEventListener("dnd:end", () => {
    if (!rerenderAfterDrag) return;
    rerenderAfterDrag = false;
    scheduleRerender();
  });
}

// 화면 시작
async function start() {
  // 첫 화면을 그리기 전에 꾸미기부터 적용한다. 그 전까지 newtab.css가 화면을 숨겨서 기본 색이 잠깐 보이지 않는다 (F18-13)
  // 읽지 못해도 기본 꾸미기로 화면은 보여 준다
  const photosAt = photosVersion;
  try {
    const [stored, photos] = await Promise.all([load(), loadPhotos()]);
    lastPhotos = photos;
    loadedPhotosVersion = photosAt;
    applyAppearance(stored.appearance, photos);
  } catch (error) {
    console.warn("꾸미기를 읽지 못해 기본값으로 보여요", error);
    applyAppearance(null, null);
  }
  await loadCategories();
  registerListeners();
  await refresh();
  // 첫 화면을 그린 뒤, 지난 새 탭이 0.5초 안에 닫혀 실행되지 못한 북마크바 최신화 예약이 남아 있을 때만 한 번 한다
  // 예약 표시가 없으면 크롬 북마크를 건드리지 않는다. 화면을 기다리게 하지 않게 await하지 않고, 실패는 bookmarks.js가 warn만 남긴다
  touchBookmarksBarIfPending().catch(() => {});
}

start().catch((error) => {
  console.error("화면을 시작하지 못했어요", error);
  // 어떤 오류여도 숨긴 화면은 다시 보여 준다 (F18-13). 이미 적용한 꾸미기는 그대로 둔다
  document.documentElement.dataset.appearanceReady = "true";
  showToast("화면을 불러오지 못했어요");
});
