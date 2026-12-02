// 담당: 팀원 C · 이슈 #11 · 명세: N19, N20, N21, N37 (F05, F06, F09, F10)
// 정리 대상과 폴더 계획. 계산만 한다 (크롬 API를 쓰지 않고, 필요한 값은 모두 입력으로 받는다).

import { classify } from "./classify.js";

// 크롬의 가져오기 폴더 이름. 크롬이 가져오기 폴더에 따로 표시를 남기지 않아 이름으로 판단한다 (F05-04).
// 북마크바·기타 북마크·모바일 북마크 바로 아래에 있는 폴더에만 적용한다.
// 범위(명세 v14): 한국어 크롬의 파일 가져오기("가져온 북마크")만 다룬다.
//   영어 크롬의 "Imported"나 다른 브라우저의 북마크를 가져왔을 때의 이름은 확인할 수 없어 넣지 않는다.
const IMPORT_FOLDER_NAMES = ["가져온 북마크"];

// 명세 v17: 북마크바에서 마지막으로 연 지 30일 "미만"이면 요즘 쓰는 북마크로 보고 뺀다
const RECENT_MS = 30 * 24 * 60 * 60 * 1000;

// 주소가 javascript: 또는 chrome:// 로 시작하는지. 앞뒤 공백과 대소문자는 무시한다
function isSkippedUrl(url) {
  const u = (url || "").trim().toLowerCase();
  return u.startsWith("javascript:") || u.startsWith("chrome://");
}

// 북마크바에 있고 dateLastUsed가 now 기준 30일 미만인 북마크
function isRecentBar(bookmark, now) {
  return bookmark.rootType === "bar" && bookmark.dateLastUsed != null && now - bookmark.dateLastUsed < RECENT_MS;
}

// 바로 아래의 북마크를 정리 대상으로 삼을 폴더의 ID를 모은다
function targetParentIds(tree, excludeBar, includeFolderIds) {
  const roots = tree.roots || {};
  const rootIds = [roots.bar, roots.other, roots.mobile].filter(Boolean).map((r) => r.id);
  const ids = new Set();

  // ① 최상위 폴더 바로 아래
  // 명세 v17: excludeBar는 북마크바 바로 아래만 뺀다 (북마크바 안의 가져오기 폴더는 그대로)
  for (const id of rootIds) {
    if (excludeBar && roots.bar && id === roots.bar.id) continue;
    ids.add(id);
  }

  const include = new Set(includeFolderIds);
  for (const f of tree.folders || []) {
    // ② 최상위 폴더 바로 아래의 가져오기 폴더. 그 안의 폴더는 사용자 폴더라 넣지 않는다
    if (rootIds.includes(f.parentId) && IMPORT_FOLDER_NAMES.includes(f.title)) ids.add(f.id);
    // ③ 사용자가 포함하기로 고른 폴더. 회사 관리 폴더와 고르지 않은 쪽 최상위 폴더 안의 것은 무시한다
    // 명세 v17: includeFolderIds는 그 폴더의 바로 아래 북마크만 넣는다 (하위 폴더는 넣지 않음)
    if (include.has(f.id) && f.rootType !== "managed" && f.rootChosen !== false) ids.add(f.id);
  }
  return ids;
}

// N19: 정리 대상 북마크를 고른다. options: { 북마크바 제외, 포함할 사용자 폴더 }
// 크롬의 가져오기 폴더 바로 아래의 북마크도 대상에 넣는다. 가져오기 폴더 안의 폴더는 사용자 폴더로 본다 (F05-04, v12)
export function getTargets(tree, stored, options, now) {
  // 명세 v17: options는 { excludeBar: false, includeFolderIds: [] }. 빠진 값은 기본값으로 채운다
  const { excludeBar = false, includeFolderIds = [] } = options || {};
  const manualMoves = (stored && stored.manualMoves) || {};
  const parentIds = targetParentIds(tree, excludeBar, includeFolderIds || []);

  // tree.bookmarks의 순서를 그대로 두고, 같은 북마크는 한 번만 넣는다
  const seen = new Set();
  return (tree.bookmarks || []).filter((b) => {
    if (seen.has(b.id) || !parentIds.has(b.parentId)) return false;
    if (b.rootType === "managed" || b.rootChosen === false) return false;
    if (isRecentBar(b, now)) return false;
    if (isSkippedUrl(b.url)) return false;
    if (Object.hasOwn(manualMoves, b.id)) return false;
    seen.add(b.id);
    return true;
  });
}

// 대상 수에 따른 폴더 수 상한: 10~29개 → 3, 30~59개 → 4, 60~99개 → 5, 100개 이상 → 6
function folderLimit(count) {
  if (count >= 100) return 6;
  if (count >= 60) return 5;
  if (count >= 30) return 4;
  return 3;
}

// N20: 폴더 계획을 세운다
// 출력: { type: "folders", folders: [{ name, items, reasons }], rest } 또는 { type: "pin", reason }
export function makePlan(targets, categories) {
  // 명세 v17: pin의 reason은 코드 "tooFew"(대상 10개 미만) · "noGroup"(3개 이상 모인 카테고리 없음). 화면 문구는 cards.js가 만든다
  if (targets.length < 10) return { type: "pin", reason: "tooFew" };

  // 카테고리별로 모은다. targets 순서대로 넣으므로 items도 targets의 순서를 따른다
  // 분류되지 않은 북마크와 "기타" 카테고리는 폴더로 만들지 않는다
  const groups = new Map();
  for (const b of targets) {
    const r = classify(b, categories);
    if (r.category === null || r.category === "기타") continue;
    if (!groups.has(r.category)) groups.set(r.category, { name: r.category, items: [], reasons: [] });
    const g = groups.get(r.category);
    g.items.push(b);
    // 명세 v17: reasons는 items와 같은 순서·같은 길이이고, 각 칸은 { bookmarkId, step, rule, needsCheck }
    g.reasons.push({ bookmarkId: b.id, step: r.step, rule: r.rule, needsCheck: r.needsCheck });
  }

  // 3개 이상인 카테고리만 후보. 개수가 많은 것부터, 같으면 분류표에 먼저 적힌 것부터
  const order = new Map(categories.categories.map((c, i) => [c.name, i]));
  const candidates = [...groups.values()]
    .filter((g) => g.items.length >= 3)
    .sort((a, b) => b.items.length - a.items.length || order.get(a.name) - order.get(b.name));
  if (candidates.length === 0) return { type: "pin", reason: "noGroup" };

  const folders = candidates.slice(0, folderLimit(targets.length));
  const placed = folders.reduce((sum, f) => sum + f.items.length, 0);
  // 명세 v17: rest는 어느 폴더에도 들어가지 않은 대상의 개수(숫자)
  return { type: "folders", folders, rest: targets.length - placed };
}

// 고정 후보의 최대 개수 (F09-03)
// 독의 10개 상한은 여기서 보지 않는다. store.pin이 지킨다 (명세에 없어 정함)
const PIN_MAX = 5;

// http·https 주소의 호스트(소문자, 앞의 "www." 뗌). 그 밖의 주소·해석 못 하는 주소는 null
// 호스트가 완전히 같을 때만 같은 사이트다. 하위 도메인은 다른 사이트이고, 포트는 보지 않는다
function siteHost(url) {
  if (typeof url !== "string") return null;
  try {
    const u = new URL(url.trim());
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return u.hostname.toLowerCase().replace(/^www\./, "");
  } catch (e) {
    return null;
  }
}

// lastOpenedByUs[id]와 dateLastUsed 중 더 최근 값. 하나만 있으면 그 값, 둘 다 없으면 null(연 적 없음)
// F04-03과 같은 기준
// dateLastUsed도 연 시각으로 본다 (명세 N21에 없어 F04-03을 따라 정함). dateAdded로 대신하지 않는다
function openedAt(bookmark, lastOpenedByUs) {
  const id = String(bookmark.id);
  const us = lastOpenedByUs && Object.hasOwn(lastOpenedByUs, id) ? lastOpenedByUs[id] : null;
  const times = [us, bookmark.dateLastUsed].filter(Number.isFinite);
  return times.length ? Math.max(...times) : null;
}

// N21: 고정 후보 최대 5개. 자주 방문한 사이트와 호스트가 같은 북마크 먼저, 부족하면 최근에 연 순
// topSites는 계산에만 쓰고 저장하지 않는다 (F09-04)
export function pickPinCandidates(bookmarks, topSites, stored) {
  const lastOpenedByUs = (stored && stored.lastOpenedByUs) || {};
  const pinned = new Set(((stored && Array.isArray(stored.pinned)) ? stored.pinned : []).map(String));

  // 후보 모음: 입력 순서대로, 같은 id는 처음 것만
  // 이미 고정한 것과 javascript: 북마크는 뺀다 (명세에 없어 정함)
  const seenIds = new Set();
  const pool = [];
  for (const b of Array.isArray(bookmarks) ? bookmarks : []) {
    if (!b || b.id == null) continue;
    const id = String(b.id);
    if (seenIds.has(id)) continue;
    seenIds.add(id);
    if (pinned.has(id)) continue;
    if (typeof b.url === "string" && b.url.trim().toLowerCase().startsWith("javascript:")) continue;
    pool.push({ b, host: siteHost(b.url), at: openedAt(b, lastOpenedByUs) });
  }

  const picked = [];
  const pickedIds = new Set();
  const take = (c) => {
    picked.push(c.b);
    pickedIds.add(String(c.b.id));
  };

  // ① 자주 방문한 사이트를 목록 순서대로. 호스트가 같은 후보 중 하나만 고른다
  // 사이트 하나에 북마크 하나 (명세에 없어 정함): 최근에 연 것, 같거나 둘 다 없으면 입력 순서가 앞인 것
  const seenHosts = new Set();
  for (const site of Array.isArray(topSites) ? topSites : []) {
    if (picked.length >= PIN_MAX) break;
    const host = siteHost(site && site.url);
    if (!host || seenHosts.has(host)) continue;
    seenHosts.add(host);
    let best = null;
    for (const c of pool) {
      if (c.host !== host || pickedIds.has(String(c.b.id))) continue;
      if (!best || (c.at ?? -Infinity) > (best.at ?? -Infinity)) best = c;
    }
    if (best) take(best);
  }

  // ② 모자라면 아직 안 고른 후보 중 연 적 있는 것을 최근에 연 순(같으면 입력 순서)으로 채운다
  // 연 적 없는 북마크는 넣지 않으므로 0개일 수 있다 (F09-09)
  if (picked.length < PIN_MAX) {
    const rest = pool
      .map((c, i) => ({ c, i }))
      .filter(({ c }) => c.at != null && !pickedIds.has(String(c.b.id)))
      .sort((x, y) => y.c.at - x.c.at || x.i - y.i);
    for (const { c } of rest) {
      if (picked.length >= PIN_MAX) break;
      take(c);
    }
  }

  return picked;
}

// F03-10·11 (N41 보조): 앱 폴더를 옮겨 넣을 수 있는 폴더 목록. 출력: [{ id, title, depth, current }]
// 순서는 folders.js의 앱 "폴더로 이동" 목록(destinationsOf)과 같다: 북마크바 → 기타 북마크 → 모바일 북마크,
// 최상위 폴더(depth 0) 다음에 그 아래 폴더를 index 순으로 깊이 우선
// 옮기는 폴더 자신과 그 안의 모든 하위 폴더는 뺀다 (자기 안으로 넣으면 크롬 move가 오류). 자신을 빼면 그 아래로 내려가지 않으므로 자손도 빠진다
// 고르지 않은 쪽(rootChosen false)과 관리자 폴더(managed)는 목적지로 넣지 않는다 (앱 "폴더로 이동"과 같은 기준)
// current: 지금 들어 있는 폴더(부모)면 true. 없는 폴더·관리자 폴더(크롬이 옮기지 못함)면 빈 배열. 입력 tree는 고치지 않는다
export function folderMoveTargets(tree, folderId) {
  const folders = Array.isArray(tree?.folders) ? tree.folders : [];
  const id = String(folderId);
  const moving = folders.find((f) => String(f.id) === id);
  if (!moving || moving.rootType === "managed") return [];
  const parentId = String(moving.parentId);

  const byParent = new Map();
  for (const f of folders) {
    if (f.rootChosen === false || f.rootType === "managed") continue;
    if (String(f.id) === id) continue;
    const key = String(f.parentId);
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key).push(f);
  }

  const result = [];
  const add = (node, depth) => {
    const nodeId = String(node.id);
    result.push({ id: nodeId, title: node.title || "이름 없는 폴더", depth, current: nodeId === parentId });
  };
  const walk = (key, depth) => {
    // byParent의 배열은 여기서 만든 새 배열이라 정렬해도 입력이 바뀌지 않는다
    const children = (byParent.get(key) ?? []).sort((a, b) => a.index - b.index);
    for (const child of children) {
      add(child, depth);
      walk(String(child.id), depth + 1);
    }
  };
  const roots = tree?.roots ?? {};
  for (const key of ["bar", "other", "mobile"]) {
    const root = roots[key];
    if (!root) continue;
    add(root, 0);
    walk(String(root.id), 1);
  }
  return result;
}

// N37: 폴더 밖에 같은 카테고리가 3개 이상 모이면 새 폴더를 제안. 출력: [{ name, items }]
// 명세 v19 F10-06: 우리가 만든 폴더(history의 createdFolderIds 중 남아 있는 것)와 합쳐 상한을 넘지 않게 제안한다
export function suggestNewFolders(tree, stored, categories) {
  const t = tree || {};
  const folders = t.folders || [];
  const bookmarks = t.bookmarks || [];

  // ① 폴더 밖 정리 대상
  // 명세에 없어 정함: 첫 정리와 같은 범위(기본 options). N37에는 now 입력이 없어 북마크바 최근 30일 보호는 하지 않는다
  const targets = getTargets(t, stored, {});

  // ② 우리가 만든 폴더: 모든 기록의 createdFolderIds 중 트리에 아직 있는 것. undoneAt은 보지 않는다
  const folderIds = new Set(folders.map((f) => String(f.id)));
  const ours = new Set();
  for (const entry of (stored && stored.history) || []) {
    for (const id of (entry && entry.createdFolderIds) || []) {
      if (folderIds.has(String(id))) ours.add(String(id));
    }
  }

  // ③ 상한
  // F10-06 비고: 폴더 밖 정리 대상 + 우리 폴더 안 북마크의 수로 상한을 정한다. 우리 폴더 바로 아래만 센다(명세에 없어 정함)
  const counted = new Set(targets.map((b) => String(b.id)));
  for (const b of bookmarks) {
    if (ours.has(String(b.parentId))) counted.add(String(b.id));
  }
  const room = folderLimit(counted.size) - ours.size;
  if (room <= 0) return [];

  // ④ 같은 이름의 폴더가 이미 있는 카테고리는 제안하지 않는다
  // classify.js suggestForNew(N24)와 같은 기준: 관리자 폴더는 빼고 이름으로 찾는다. 기준이 다르면 추천도 제안도 못 받는 북마크가 생긴다
  // 카테고리 이름 또는 옛 이름(aliases) 중 하나라도 같은 이름의 폴더가 있으면 그 카테고리는 제안하지 않는다
  const titles = new Set(folders.filter((f) => f.rootType !== "managed").map((f) => f.title));
  const taken = new Set(
    categories.categories
      .filter((c) => [c.name, ...(c.aliases ?? [])].some((name) => titles.has(name)))
      .map((c) => c.name)
  );

  // ⑤ 묶기와 정렬은 makePlan과 같은 규칙이다 (null·"기타" 제외, 3개 이상, 개수가 많은 순 → 분류표 순서)
  const groups = new Map();
  for (const b of targets) {
    const { category } = classify(b, categories);
    if (category === null || category === "기타" || taken.has(category)) continue;
    if (!groups.has(category)) groups.set(category, []);
    groups.get(category).push(b);
  }
  const order = new Map(categories.categories.map((c, i) => [c.name, i]));
  const candidates = [...groups.entries()]
    .filter(([, items]) => items.length >= 3)
    .sort((a, b) => b[1].length - a[1].length || order.get(a[0]) - order.get(b[0]));

  // ⑥ 남은 칸 수까지만. items는 tree.bookmarks의 객체 그대로, targets 순서
  return candidates.slice(0, room).map(([name, items]) => ({ name, items }));
}
