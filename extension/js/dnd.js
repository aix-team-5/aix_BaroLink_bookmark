// 담당: 팀원 D · 이슈 #19 · 명세: N36 (F17, P3)
// 드래그 이동. SortableJS는 쓰지 않고 크롬 기본 끌어 놓기(HTML drag and drop)로 한다 (명세 v22 N36, Q5). v21까지의 initDnd는 v22에서 세 함수로 나눠 지웠다
// - 앱: 끄는 쪽(점 3개 손잡이)은 makeDraggable, 놓는 쪽은 makeDropTarget(앱 폴더·하위 폴더)·makeSortable(폴더 팝업 안 순서)
// - 폴더(추가): 끄는 쪽은 makeFolderDraggable(폴더 타일을 감싼 칸), 놓는 쪽은 같은 makeDropTarget. 가운데는 안에 넣기, 왼쪽·오른쪽 끝은 앞·뒤에 놓기
// - 놓으면 bookmarks.js의 moveBookmark(N03)만 부르고 DOM은 그대로 둔다. 화면은 크롬 onMoved 알림으로 render.js가 다시 그린다
// - setPending을 부르지 않는다. 그래서 다른 폴더로 옮기면 서비스 워커가 manualMoves에 기록한다 (F17-01, F15-02와 같음)
// - 표시(F17-06~09)는 드래그 이벤트에서 CSS 클래스만 붙이고 뗀다. 모양은 newtab.css의 .dnd-*

import { loadTree, moveBookmark } from "./bookmarks.js";
import { appIcon, showToast } from "./ui.js";

// 끄는 동안의 상태. 끄지 않을 때는 null
// 앱: { kind: "bookmark", bookmark, tile } · 폴더: { kind: "folder", folder, tile, allowed, onDropInto }
// allowed: 이 폴더를 넣거나 그 옆에 놓을 수 있는 폴더 ID들 (folders.js가 plan.js folderMoveTargets로 정한다. 자기·하위 폴더 제외)
let drag = null;
// 놓을 수 있는 폴더 타일 { tile, folderId, name, parentId, index }. 끌기를 시작할 때 점선 테두리를 붙인다 (F17-06)
// parentId·index는 폴더를 끌 때 그 타일 앞·뒤에 놓는 데 쓴다. 없으면 앞·뒤에는 놓지 않는다
const targets = new Set();
// 폴더를 끌 때 타일 너비의 왼쪽·오른쪽 이만큼은 '앞·뒤에 놓기', 가운데는 '안에 넣기' (시안)
const SIDE_RATIO = 0.24;
// 폴더 끌기의 데이터 종류 (앱 끌기와 다른 이름)
const FOLDER_DRAG_TYPE = "application/x-barolink-folder";
// 화면 위·아래 가장자리에서 자동으로 굴리는 거리와 범위 (F17-01 비고)
const EDGE_PX = 64;
const SCROLL_STEP = 18;
// 우리 끌기인지 알아보는 데이터 종류 (다른 탭·파일 끌기와 섞이지 않게)
const DRAG_TYPE = "application/x-barolink-bookmark";
// F17-10: 끄는 동안 <html>에 붙이는 클래스. 끝나면 떼고 document에 "dnd:end"를 보낸다
const DRAGGING_CLASS = "is-dragging";
// 폴더에 놓을 때 빨려 들어가는 효과의 길이(ms). newtab.css의 --motion-absorb와 같다
const ABSORB_MS = 200;
// 효과 뒤에 끌던 칸이 그대로 남아 있으면(옮기지 못했거나 다시 그려지지 않음) 다시 보이게 하는 때(ms)
const ABSORB_RESTORE_MS = 1500;
// 효과가 끝나면 '끄는 중'을 떼는 타이머. 효과가 도는 중에 새 끌기가 시작되면 지운다
let holdTimer = null;

// 끄는 쪽: 앱 칸에 점 3개 손잡이를 붙이고, 손잡이로만 끌 수 있게 한다 (F17-01·02)
// tile: 앱 하나를 감싸는 요소(손잡이를 그 안에 붙인다). bookmark: loadTree의 북마크 객체
// 관리자가 정한 북마크(unmodifiable)에는 손잡이를 붙이지 않는다 (F17-04). 북마크 검색 결과에는 부르지 않는다 (F17-04)
export function makeDraggable(tile, bookmark) {
  if (!tile || !bookmark || bookmark.id == null || bookmark.unmodifiable) return;
  tile.classList.add("dnd-item");
  tile.dataset.bookmarkId = String(bookmark.id);
  items.set(tile, bookmark);

  // 끌 수 있다는 것을 알 수 있게 앱 칸 왼쪽에 세로 점 3개(3행 1열) 손잡이를 늘 보인다. 이 손잡이를 잡아야 끌린다 (사용자 피드백)
  // 버튼 안에서는 크롬이 끌기를 시작하지 못하므로 손잡이는 버튼 밖(감싼 칸 안)에 붙인다. 앱 아이콘·이름을 누르면 지금처럼 앱이 열린다
  const handle = document.createElement("span");
  handle.className = "dnd-handle";
  handle.draggable = true;
  handle.title = "끌어서 폴더에 넣기";
  handle.setAttribute("aria-hidden", "true");
  handle.addEventListener("dragstart", (event) => start(event, tile, bookmark));
  handle.addEventListener("dragend", finish);
  // 손잡이를 눌러도 앱이 열리지 않게 한다
  handle.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
  });
  tile.appendChild(handle);
}

// 놓는 쪽: 앱 폴더·하위 폴더 타일. 위에 놓으면 그 폴더 맨 뒤로 옮긴다 (F17-01·02)
// options.name: 안내에 쓸 폴더 이름. 없으면 타일 안의 .folder__name 글자를 쓴다
// options.parentId·options.index: 이 폴더의 상위 폴더 ID와 크롬 index. 넘기면 폴더를 끌어 이 타일 앞·뒤에 놓아 순서를 바꿀 수 있다
export function makeDropTarget(tile, folderId, options = {}) {
  if (!tile || folderId == null) return;
  const entry = {
    tile,
    folderId: String(folderId),
    name: options.name ?? null,
    parentId: options.parentId == null ? null : String(options.parentId),
    index: Number.isFinite(options.index) ? options.index : null,
  };
  targets.add(entry);
  tile.classList.add("dnd-target");

  // 놓을 수 있을 때만 preventDefault 한다. 하지 않으면 크롬이 '놓을 수 없음' 모양을 보인다 (F17-09)
  const over = (event) => {
    const mode = dropMode(entry, event);
    if (!mode) {
      // 폴더를 끄는 중이면 이 타일의 표시를 지운다 (앞·뒤·안 사이를 오갈 때 남지 않게)
      if (drag && drag.kind === "folder") clearEntry(entry);
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
    if (mode === "inside") {
      if (!tile.classList.contains("dnd-over")) {
        clearOver();
        // 팝업 안 하위 폴더 위로 오면 앱 사이 세로 막대는 지운다 (목록의 dragover까지 올라가지 않으므로 여기서 지운다)
        clearAllBars();
        tile.classList.add("dnd-over");
        // 안내 문구는 CSS가 data-drop-label을 글자로만 보인다 (HTML로 읽지 않음)
        tile.dataset.dropLabel = `'${folderName(entry)}'에 넣기`;
      }
      return;
    }
    // 폴더를 이 타일 앞·뒤에 놓기: 세로 막대 (앱 순서 바꾸기와 같은 모양, F17-08)
    clearOver();
    const cell = cellOf(entry);
    const cls = mode === "before" ? "dnd-insert-before" : "dnd-insert-after";
    if (!cell.classList.contains(cls)) {
      clearAllBars();
      cell.classList.add(cls);
    }
  };
  tile.addEventListener("dragenter", over);
  tile.addEventListener("dragover", over);
  tile.addEventListener("dragleave", (event) => {
    // 타일 안의 다른 요소로 옮겨 가는 것은 벗어난 것이 아니다
    if (event.relatedTarget && tile.contains(event.relatedTarget)) return;
    clearEntry(entry);
  });
  tile.addEventListener("drop", (event) => {
    const mode = dropMode(entry, event);
    if (!mode) return;
    event.preventDefault();
    event.stopPropagation();
    const source = drag.tile;

    if (drag.kind === "folder") {
      const folder = drag.folder;
      if (mode === "inside") {
        const onDropInto = drag.onDropInto;
        // 놓은 자리에서 폴더가 대상 폴더로 빨려 들어간다 (앱과 같은 효과)
        const played = playAbsorb(event, source, tile, null, "folder");
        finish({ hold: played });
        // 안내·되돌리기는 folders.js가 맡는다 (메뉴 "폴더로 이동"과 같은 처리). 없으면 맨 뒤로 옮기기만 한다
        if (typeof onDropInto === "function") onDropInto(entry.folderId, folderName(entry));
        else move(folder, entry.folderId, undefined, tile, "폴더를 옮기지 못했어요");
        return;
      }
      // 앞·뒤에 놓기: 그 타일과 같은 상위 폴더 안에서 그 자리로 옮긴다
      // 끄는 동안 다른 창·동기화로 순서가 바뀌었을 수 있어(끄는 동안은 다시 그리지 않는다) 놓는 순간의 자리를 다시 읽어 계산한다
      const drawnIndex = folderFinalIndex(entry, mode);
      finish();
      moveBeside(folder, entry, mode, drawnIndex, tile);
      return;
    }

    const bookmark = drag.bookmark;
    // 놓은 자리(마우스)에서 앱이 폴더로 빨려 들어가는 효과. 효과가 도는 동안은 '끄는 중'을 남겨 다시 그리기를 미룬다 (F17-10)
    const played = playAbsorb(event, source, tile, bookmark, "bookmark");
    finish({ hold: played });
    // 맨 뒤로 (index를 넘기지 않음). 크롬 북마크는 효과를 기다리지 않고 바로 옮긴다
    move(bookmark, entry.folderId, undefined, tile);
  });
}

// 끄는 쪽: 앱 폴더 타일을 끌 수 있게 한다 (내 폴더 줄·팝업 안 하위 폴더)
// cell: 폴더 타일(button)을 감싼 요소. 버튼 안에서는 크롬이 끌기를 시작하지 못하므로 감싼 요소를 끌 수 있게 한다
// folder: loadTree의 폴더 객체 { id, parentId, index, title }
// options.allowed: 이 폴더를 넣거나 옆에 놓을 수 있는 폴더 ID 목록. 여기 없는 폴더에는 놓을 수 없다 (자기·하위 폴더, 관리자·고르지 않은 쪽 제외)
// options.onDropInto(folderId, name): 다른 폴더 안에 놓았을 때 부른다. 안내와 6초 되돌리기는 부르는 쪽이 맡는다
// 놓을 수 있는 곳: makeDropTarget을 붙인 폴더 타일의 가운데(안에 넣기)와 왼쪽·오른쪽 끝(앞·뒤에 놓기)
export function makeFolderDraggable(cell, folder, options = {}) {
  if (!cell || !folder || folder.id == null) return;
  const allowed = new Set([...(options.allowed ?? [])].map(String));
  cell.classList.add("dnd-folder");
  cell.draggable = true;
  cell.addEventListener("dragstart", (event) => {
    // 안쪽의 앱 칸(.dnd-item)이 시작한 끌기는 그쪽이 맡는다 (지금 폴더 칸 안에는 앱 칸이 없지만, 생겨도 섞이지 않게)
    const from = event.target;
    if (from && from !== cell && typeof from.closest === "function" && from.closest(".dnd-item")) return;
    drag = { kind: "folder", folder, tile: cell, allowed, onDropInto: options.onDropInto };
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData(FOLDER_DRAG_TYPE, String(folder.id));
      // 미리보기 안의 파비콘 그림에서 시작하면 그림만 끌려가 보이므로, 폴더 타일 전체가 끌려가는 모양으로 바꾼다
      if (from !== cell && typeof event.dataTransfer.setDragImage === "function") {
        const rect = cell.getBoundingClientRect();
        event.dataTransfer.setDragImage(cell, Math.round(rect.width / 2), Math.round(rect.height / 3));
      }
    }
    beginDrag(cell);
  });
  cell.addEventListener("dragend", finish);
}

// 놓는 쪽: 폴더 팝업 안의 앱 목록. 앱 사이에 놓으면 그 자리로 옮겨 순서를 바꾼다 (F17-02·08)
// listEl: 앱 칸(makeDraggable을 부른 요소)이 들어 있는 목록. parentId: 그 목록이 보여 주는 폴더 ID
// 목록 안의 하위 폴더 타일은 makeDropTarget이 맡는다 (그 위에서는 세로 막대를 보이지 않는다)
export function makeSortable(listEl, parentId) {
  if (!listEl || parentId == null) return;
  const folderId = String(parentId);
  listEl.classList.add("dnd-sortable");

  const over = (event) => {
    // 앱 사이 순서 바꾸기는 앱을 끌 때만 (폴더는 폴더 타일의 앞·뒤에 놓는다)
    if (!drag || drag.kind !== "bookmark") return;
    // 하위 폴더 타일 위면 그 타일이 맡는다
    if (insideTarget(event.target, listEl)) {
      clearBar(listEl);
      return;
    }
    const spot = spotAt(listEl, event);
    if (!spot || isSameSpot(listEl, spot, folderId)) {
      clearBar(listEl);
      return;
    }
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
    showBar(listEl, spot);
  };
  listEl.addEventListener("dragenter", over);
  listEl.addEventListener("dragover", over);
  listEl.addEventListener("dragleave", (event) => {
    if (event.relatedTarget && listEl.contains(event.relatedTarget)) return;
    clearBar(listEl);
  });
  listEl.addEventListener("drop", (event) => {
    if (!drag || drag.kind !== "bookmark" || insideTarget(event.target, listEl)) return;
    const spot = spotAt(listEl, event);
    if (!spot || isSameSpot(listEl, spot, folderId)) return;
    event.preventDefault();
    const bookmark = drag.bookmark;
    const index = finalIndex(bookmark, folderId, listEl, spot);
    finish();
    move(bookmark, folderId, index, listEl);
  });
}

// ----- 안쪽 -----

// 앱 칸 → 북마크 (순서 바꾸기에서 놓일 자리의 크롬 순서 번호를 알아낸다)
const items = new WeakMap();

function start(event, tile, bookmark) {
  drag = { kind: "bookmark", bookmark, tile };
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData(DRAG_TYPE, String(bookmark.id));
    // 손잡이가 아니라, 앱 아이콘과 이름이 든 작은 카드가 끌려가는 모양으로 보인다 (시안)
    if (typeof event.dataTransfer.setDragImage === "function") {
      const ghost = buildGhost(tile, bookmark);
      document.body.appendChild(ghost);
      event.dataTransfer.setDragImage(ghost, 36, 36);
      // 크롬은 dragstart 안에서 모양을 찍어 두므로 바로 치워도 된다
      setTimeout(() => ghost.remove(), 0);
    }
  }
  beginDrag(tile);
}

// 앱·폴더 끌기의 공통 시작: 표시를 붙이고, 끝나는 때를 듣고, '끄는 중'을 붙인다
function beginDrag(tile) {
  // 앞 끌기의 빨려 들어가는 효과가 아직 돌고 있으면, 그 효과가 '끄는 중'을 떼지 않게 한다
  if (holdTimer !== null) {
    clearTimeout(holdTimer);
    holdTimer = null;
  }
  // F17-06: 끄는 앱(폴더)의 원래 자리를 흐리게, 놓을 수 있는 폴더에 점선 테두리
  tile.classList.add("dnd-source");
  for (const entry of [...targets]) {
    if (!entry.tile.isConnected) {
      targets.delete(entry);
      continue;
    }
    if (canDropInto(entry)) entry.tile.classList.add("dnd-candidate");
  }
  document.addEventListener("dragover", autoScroll);

  // F17-10 '끄는 중' 표시: <html>에 is-dragging. render.js·folders.js는 이게 붙어 있으면 다시 그리기를 미룬다
  document.documentElement.classList.add(DRAGGING_CLASS);
  // 끝나는 때: dragend(손잡이·폴더 칸), document의 drop, 그리고 끄던 칸이 DOM에서 빠져 dragend가 오지 않을 때를 위해 끌기 뒤 첫 pointerdown
  document.addEventListener("drop", finish);
  document.addEventListener("pointerdown", finish, { capture: true, once: true });
}

// 끄는 동안 마우스를 따라다니는 카드: 점 모양 + 앱 아이콘 + 이름 (시안). 화면 밖에 잠깐 그려 모양만 찍는다
// 아이콘은 칸에 이미 그려진 것을 복사한다(파비콘을 다시 받지 않게). 없으면 새로 그린다. 이름은 textContent로만 넣는다
function buildGhost(tile, bookmark) {
  const ghost = document.createElement("div");
  ghost.className = "dnd-ghost";
  const grip = document.createElement("span");
  grip.className = "dnd-ghost__grip";
  const drawn = tile.querySelector(".app-icon");
  const iconEl = drawn && typeof drawn.cloneNode === "function" ? drawn.cloneNode(true) : appIcon(bookmark, 48);
  const name = document.createElement("span");
  name.className = "dnd-ghost__name";
  name.textContent = bookmark.title || bookmark.url || "";
  ghost.append(grip, iconEl, name);
  return ghost;
}

// 끌기가 끝나면(놓기·Esc·취소) 모든 표시를 지운다 (F17-06)
// 여러 번 불려도 된다(놓기 → dragend → drop 순으로 겹쳐 온다). '끄는 중'을 뗄 때 한 번만 dnd:end를 보낸다 (F17-10)
// hold가 true면(빨려 들어가는 효과가 도는 중) '끄는 중'은 효과가 끝난 뒤에 뗀다. 그동안 뒤따라 오는 finish는 '끄는 중'을 건드리지 않는다
function finish(options) {
  const hold = options && options.hold === true;
  if (drag) drag.tile.classList.remove("dnd-source");
  drag = null;
  for (const entry of [...targets]) {
    entry.tile.classList.remove("dnd-candidate", "dnd-over");
    delete entry.tile.dataset.dropLabel;
    if (!entry.tile.isConnected) targets.delete(entry);
  }
  // 앱 사이 막대와 폴더 앞·뒤 막대를 모두 지운다
  clearAllBars();
  document.removeEventListener("dragover", autoScroll);
  document.removeEventListener("drop", finish);
  document.removeEventListener("pointerdown", finish, { capture: true });

  if (hold) {
    holdTimer = setTimeout(() => {
      holdTimer = null;
      releaseDragging();
    }, ABSORB_MS);
    return;
  }
  if (holdTimer !== null) return;
  releaseDragging();
}

// '끄는 중'을 떼고, 끄는 동안 미룬 다시 그리기를 한 번 하게 알린다 (F17-10)
function releaseDragging() {
  const root = document.documentElement;
  if (root.classList.contains(DRAGGING_CLASS)) {
    root.classList.remove(DRAGGING_CLASS);
    document.dispatchEvent(new CustomEvent("dnd:end"));
  }
}

// 폴더에 놓았을 때: 놓은 자리(마우스)에서 앱 아이콘이 폴더 가운데로 빨려 들어가고, 폴더가 말랑하게 한 번 튄다 (시안)
// 아이콘은 끌던 칸에 그려진 것을 복사해 원래 색과 파비콘을 그대로 쓴다. 폴더를 끌었으면 그 폴더의 미리보기(앱 색 칸)를 복사한다
// 끌던 칸은 효과가 도는 동안 숨긴다
// 효과를 보였으면 true. 움직임 줄이기를 켰거나 그릴 수 없으면 아무것도 하지 않고 false (F12-06)
// 효과 요소는 다시 그리기와 상관없는 곳(열린 팝업 안, 아니면 body)에 붙이고, 끝나면 스스로 지운다
function playAbsorb(event, source, tile, bookmark, kind = "bookmark") {
  if (typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return false;
  }
  const thumb = tile.querySelector(".folder__thumb") || tile;
  if (typeof thumb.getBoundingClientRect !== "function") return false;
  const rect = thumb.getBoundingClientRect();
  if (!rect.width || !rect.height) return false;

  // 마우스 위치가 없으면(키보드 등) 끌던 칸의 가운데에서 시작한다
  let fromX = event.clientX;
  let fromY = event.clientY;
  if (!Number.isFinite(fromX) || !Number.isFinite(fromY) || (fromX === 0 && fromY === 0)) {
    const from = source && source.isConnected ? source.getBoundingClientRect() : rect;
    fromX = from.left + from.width / 2;
    fromY = from.top + from.height / 2;
  }
  const toX = rect.left + rect.width / 2 - fromX;
  const toY = rect.top + rect.height / 2 - fromY;

  const isFolder = kind === "folder";
  const drawn = source ? source.querySelector(isFolder ? ".folder__thumb" : ".app-icon") : null;
  let iconEl = drawn && typeof drawn.cloneNode === "function" ? drawn.cloneNode(true) : null;
  if (!iconEl) {
    if (isFolder || !bookmark) return false;
    iconEl = appIcon(bookmark, 48);
  }
  // 복사한 미리보기에 붙어 있던 끌기 표시 클래스는 떼어 낸다
  iconEl.classList.remove("dnd-receive", "dnd-candidate");
  const blob = document.createElement("span");
  blob.className = isFolder ? "dnd-absorb dnd-absorb--folder" : "dnd-absorb";
  blob.setAttribute("aria-hidden", "true");
  blob.style.left = `${fromX}px`;
  blob.style.top = `${fromY}px`;
  blob.style.setProperty("--absorb-x", `${toX}px`);
  blob.style.setProperty("--absorb-y", `${toY}px`);
  blob.appendChild(iconEl);

  // showModal()로 연 팝업 안에 놓았으면 그 팝업 안에 붙인다. body에 붙이면 팝업 뒤에 가려진다
  const dialog = typeof tile.closest === "function" ? tile.closest("dialog") : null;
  (dialog && dialog.open ? dialog : document.body).appendChild(blob);

  if (source) source.classList.add("dnd-absorbed");
  thumb.classList.add("dnd-receive");
  setTimeout(() => {
    blob.remove();
    thumb.classList.remove("dnd-receive");
  }, ABSORB_MS + 40);
  // 끌던 칸은 효과가 끝나도 다시 보이지 않게 둔다. 곧 다시 그려지면서 새 자리로 옮겨 그려진다
  // (효과 끝에 바로 보이게 하면, 다시 그리기 전까지 원래 자리에 잠깐 나타났다 사라진다)
  // 옮기지 못했거나 다시 그려지지 않아 칸이 그대로 남아 있으면 조금 뒤에 다시 보이게 한다
  if (source) {
    setTimeout(() => {
      if (source.isConnected) source.classList.remove("dnd-absorbed");
    }, ABSORB_RESTORE_MS);
  }
  return true;
}

// 지금 끄는 것을 이 폴더 안에 넣을 수 있는지
// 앱: 이미 들어 있는 폴더면 옮기지 않는다 (F17-05)
// 폴더: 자기 자신이 아니고, 부르는 쪽이 넘긴 목록(allowed)에 있어야 한다. 지금 들어 있는 폴더 안에는 다시 넣지 않는다
function canDropInto(entry) {
  if (!drag) return false;
  if (drag.kind === "folder") {
    return entry.folderId !== String(drag.folder.id) && entry.folderId !== String(drag.folder.parentId) && drag.allowed.has(entry.folderId);
  }
  return String(drag.bookmark.parentId) !== entry.folderId;
}

// 이 타일에 놓으면 무엇이 되는지: "inside"(안에 넣기) · "before"/"after"(폴더를 그 앞·뒤에 놓기) · null(놓을 수 없음)
// 앱은 늘 안에 넣는다. 폴더는 타일 너비의 왼쪽·오른쪽 끝이면 앞·뒤, 가운데면 안 (시안)
function dropMode(entry, event) {
  if (!drag) return null;
  if (drag.kind !== "folder") return canDropInto(entry) ? "inside" : null;
  if (entry.folderId === String(drag.folder.id)) return null;
  const rect = entry.tile.getBoundingClientRect();
  const ratio = rect.width ? (event.clientX - rect.left) / rect.width : 0.5;
  const mode = ratio < SIDE_RATIO ? "before" : ratio > 1 - SIDE_RATIO ? "after" : "inside";
  if (mode === "inside") return canDropInto(entry) ? "inside" : null;
  // 앞·뒤에 놓으려면 그 타일의 상위 폴더 안에 이 폴더를 놓을 수 있어야 한다
  if (entry.parentId === null || entry.index === null || !drag.allowed.has(entry.parentId)) return null;
  // 지금 자리와 같으면 놓지 않는다
  if (entry.parentId === String(drag.folder.parentId) && folderFinalIndex(entry, mode) === drag.folder.index) return null;
  return mode;
}

// 폴더를 타일 X의 앞·뒤에 놓을 때 moveBookmark(N03)에 넘길 '옮긴 뒤 위치' (앱 순서 바꾸기 F17-02와 같은 규칙)
// 같은 상위 폴더 안에서 뒤쪽으로 옮기면 내 자리가 빠져 한 칸씩 당겨진다. 크롬 번호를 하나 더 받는 것은 moveBookmark가 맞춘다
// 예: [A0,B1,C2]에서 A를 C 뒤에 놓으면 2, A를 C 앞에 놓으면 1
function folderFinalIndex(entry, mode) {
  const samePlace = entry.parentId === String(drag.folder.parentId) && drag.folder.index < entry.index;
  return besideIndex(entry.index, mode, samePlace);
}

// 자리 x인 폴더의 앞·뒤에 놓을 때의 '옮긴 뒤 위치'. afterSelf: 같은 상위 폴더 안에서 내 뒤쪽에 있는 폴더인지
function besideIndex(x, mode, afterSelf) {
  if (mode === "before") return afterSelf ? x - 1 : x;
  return afterSelf ? x : x + 1;
}

// 폴더를 타일 앞·뒤에 놓는다. 크롬 북마크를 다시 읽어 대상 폴더와 끌던 폴더의 지금 자리로 계산한다
// 그사이 둘 중 하나가 지워졌거나 대상이 다른 상위 폴더로 옮겨졌으면 옮기지 않는다 (곧 다시 그려진다)
// 다시 읽지 못하면 화면에 그려 둔 자리(drawnIndex)로 옮긴다
async function moveBeside(folder, entry, mode, drawnIndex, near) {
  let tree = null;
  try {
    tree = await loadTree();
  } catch (error) {
    console.warn("북마크를 다시 읽지 못해 그려 둔 자리로 옮겨요", error);
  }
  if (!tree) {
    move(folder, entry.parentId, drawnIndex, near, "폴더를 옮기지 못했어요");
    return;
  }
  const folders = Array.isArray(tree.folders) ? tree.folders : [];
  const target = folders.find((item) => item.id === entry.folderId);
  const self = folders.find((item) => item.id === String(folder.id));
  if (!target || !self || target.parentId !== entry.parentId) return;
  const sameParent = self.parentId === target.parentId;
  const index = besideIndex(target.index, mode, sameParent && self.index < target.index);
  // 이미 그 자리면 옮기지 않는다
  if (sameParent && index === self.index) return;
  move(folder, target.parentId, index, near, "폴더를 옮기지 못했어요");
}

// 앞·뒤 막대를 붙이는 칸: 폴더 타일을 감싼 요소(.dnd-folder)가 있으면 그것, 없으면 타일
function cellOf(entry) {
  const cell = typeof entry.tile.closest === "function" ? entry.tile.closest(".dnd-folder") : null;
  return cell || entry.tile;
}

// 이 타일 하나의 끌기 표시(안에 넣기·앞·뒤 막대)를 지운다
function clearEntry(entry) {
  entry.tile.classList.remove("dnd-over");
  delete entry.tile.dataset.dropLabel;
  cellOf(entry).classList.remove("dnd-insert-before", "dnd-insert-after");
}

// 앱 사이 막대와 폴더 앞·뒤 막대를 모두 지운다
function clearAllBars() {
  for (const el of document.querySelectorAll(".dnd-insert-before, .dnd-insert-after")) {
    el.classList.remove("dnd-insert-before", "dnd-insert-after");
  }
}

function folderName(entry) {
  if (entry.name) return entry.name;
  const label = entry.tile.querySelector(".folder__name");
  return (label && label.textContent.trim()) || "폴더";
}

function clearOver() {
  for (const entry of targets) {
    entry.tile.classList.remove("dnd-over");
    delete entry.tile.dataset.dropLabel;
  }
}

function insideTarget(node, listEl) {
  let el = node;
  while (el && el !== listEl) {
    if (el.classList && el.classList.contains("dnd-target")) return true;
    el = el.parentNode;
  }
  return false;
}

// 마우스가 있는 앱 칸과, 그 앞인지 뒤인지 { tile, bookmark, after }
// 칸은 가로로 놓이므로 칸 가운데보다 왼쪽이면 앞, 오른쪽이면 뒤다
function spotAt(listEl, event) {
  let el = event.target;
  while (el && el !== listEl && !(el.classList && el.classList.contains("dnd-item"))) el = el.parentNode;
  if (!el || el === listEl) return null;
  const bookmark = items.get(el);
  if (!bookmark || typeof bookmark.index !== "number") return null;
  const rect = el.getBoundingClientRect();
  return { tile: el, bookmark, after: event.clientX > rect.left + rect.width / 2 };
}

// 놓을 자리 바로 오른쪽의 앱 칸 (명세 v22 F17-02·N36). 칸 앞에 놓으면 그 칸, 칸 뒤에 놓으면 목록에서 다음 앱 칸, 맨 끝이면 null
// 앱 칸(.dnd-item)만 센다. 하위 폴더 타일과 되돌리기 칸(.bookmark--removed)은 앱이 아니므로 건너뛴다
// 팝업은 하위 폴더를 앞에 따로 그리므로 화면 순번이 아니라 이 앱의 크롬 index를 기준으로 삼는다
function rightApp(listEl, spot) {
  if (!spot.after) return spot.bookmark;
  const cells = [...listEl.querySelectorAll(".dnd-item")];
  const next = cells[cells.indexOf(spot.tile) + 1];
  return next ? items.get(next) ?? null : null;
}

// moveBookmark(N03)에 넘길 '옮긴 뒤 위치'. undefined면 index 없이 부른다(맨 뒤)
// 오른쪽 앱 X가 있으면: 끄는 앱이 같은 폴더에 있고 그 index가 X.index보다 작으면 X.index - 1, 아니면 X.index
// 같은 폴더 뒤쪽으로 옮길 때 크롬이 번호를 하나 더 받는 것은 moveBookmark가 맞춘다 (F17-02 비고)
// 예: [A0,B1,C2,D3]에서 A를 B와 C 사이에 놓으면 오른쪽 앱 C(2) → 2 - 1 = 1 → [B,A,C,D]
function finalIndex(bookmark, folderId, listEl, spot) {
  const right = rightApp(listEl, spot);
  if (!right || typeof right.index !== "number") return undefined;
  if (String(bookmark.parentId) === folderId && bookmark.index < right.index) return right.index - 1;
  return right.index;
}

// 순서가 그대로인 자리면 true (계산한 값이 지금 index와 같으면 부르지 않는다)
// 맨 끝(오른쪽 앱 없음)은 끄는 앱이 이미 목록의 마지막 앱일 때 그대로다
function isSameSpot(listEl, spot, folderId) {
  if (!drag) return true;
  const bookmark = drag.bookmark;
  if (String(spot.bookmark.id) === String(bookmark.id)) return true;
  if (String(bookmark.parentId) !== folderId) return false;
  const right = rightApp(listEl, spot);
  if (!right) {
    const cells = [...listEl.querySelectorAll(".dnd-item")];
    const last = items.get(cells[cells.length - 1]);
    return Boolean(last) && String(last.id) === String(bookmark.id);
  }
  return String(right.id) === String(bookmark.id) || finalIndex(bookmark, folderId, listEl, spot) === bookmark.index;
}

// F17-08: 놓일 자리에 세로 막대
function showBar(listEl, spot) {
  const cls = spot.after ? "dnd-insert-after" : "dnd-insert-before";
  if (spot.tile.classList.contains(cls)) return;
  clearBar(listEl);
  spot.tile.classList.add(cls);
}

function clearBar(listEl) {
  for (const el of listEl.querySelectorAll(".dnd-insert-before, .dnd-insert-after")) {
    el.classList.remove("dnd-insert-before", "dnd-insert-after");
  }
}

// 끄는 동안 화면 위·아래 가장자리에 가면 그쪽으로 굴린다 (F17-01 비고)
function autoScroll(event) {
  const height = window.innerHeight;
  if (event.clientY < EDGE_PX) window.scrollBy(0, -SCROLL_STEP);
  else if (event.clientY > height - EDGE_PX) window.scrollBy(0, SCROLL_STEP);
}

// 크롬 북마크(앱 또는 폴더)를 옮긴다. 실패하면 안내만 띄운다 (화면은 onMoved 알림으로 다시 그려지므로 직접 고치지 않는다)
async function move(node, folderId, index, near, failText = "북마크를 옮기지 못했어요") {
  try {
    await moveBookmark(node.id, folderId, index);
  } catch (error) {
    console.warn(failText, error);
    // 팝업 안에서 놓았으면 그 팝업 안에 띄운다 (#toast는 showModal 배경 뒤에 가려진다)
    const dialog = near && typeof near.closest === "function" ? near.closest("dialog") : null;
    showToast(failText, { container: dialog && dialog.open ? dialog : null });
  }
}
