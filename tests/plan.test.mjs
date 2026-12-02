// extension/js/plan.js 테스트 (팀원 C · 이슈 #11)
// 실행: node --test "tests/*.test.mjs"   (Node 20 이상. 따옴표가 필요하다)
// plan.js는 크롬 API를 쓰지 않으므로 진짜 categories.json과 정답지로 바로 확인한다.
// N21 pickPinCandidates 크롬 콘솔 확인은 tests/console-checks.md C-N21

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getTargets, makePlan, suggestNewFolders, pickPinCandidates as pick, folderMoveTargets } from "../extension/js/plan.js";

const categories = JSON.parse(readFileSync(new URL("../extension/data/categories.json", import.meta.url), "utf8"));
const answerKey = JSON.parse(readFileSync(new URL("./answer-key-100.json", import.meta.url), "utf8"));

// 카테고리별로 분류표 sites에서 고른 사이트
const SITES = {
  "학교": "everytime.kr",
  "동영상": "youtube.com",
  "AI 도구": "chatgpt.com", // v3: 온라인 강의가 동영상으로 합쳐져, 9개를 맞추려고 새 카테고리 하나로 바꿈
  "블로그·글": "velog.io",
  "문서·협업": "docs.google.com",
  "개발": "github.com",
  "취업": "saramin.co.kr",
  "쇼핑": "coupang.com",
  "커뮤니티": "reddit.com",
};

// 북마크. category가 null이면 분류되지 않는 주소
let seq = 0;
function bm(category, parentId = "1", extra = {}) {
  seq += 1;
  const url = category === null ? `https://zz-unknown.example/${seq}` : `https://${SITES[category]}/p${seq}`;
  return { id: "b" + seq, title: "x" + seq, url, parentId, rootType: "bar", rootId: "1", rootChosen: true, ...extra };
}

// 같은 카테고리 북마크 여러 개
function many(category, count, parentId = "1", extra = {}) {
  return Array.from({ length: count }, () => bm(category, parentId, extra));
}

function fd(id, title, parentId = "1", extra = {}) {
  return { id, title, parentId, rootType: "bar", rootId: "1", rootChosen: true, ...extra };
}

function tree(bookmarks, folders = []) {
  return { roots: { bar: { id: "1" }, other: { id: "2" }, mobile: null }, bookmarks, folders };
}

// 결과를 [이름, 개수]로 줄인다
const short = (r) => r.map((x) => [x.name, x.items.length]);

// 기록 하나짜리 stored
const withHistory = (...idLists) => ({
  history: idLists.map((ids, i) => ({ id: "h" + i, at: 0, type: "first", createdFolderIds: ids, moves: [], fromOrder: {}, skipped: 0 })),
});

test("suggestNewFolders: tree나 stored가 없어도 오류 없이 빈 배열", () => {
  assert.deepEqual(suggestNewFolders({}, null, categories), []);
  assert.deepEqual(suggestNewFolders(undefined, undefined, categories), []);
  assert.deepEqual(suggestNewFolders({}, undefined, categories), []);
  assert.deepEqual(suggestNewFolders(undefined, null, categories), []);
});

test("suggestNewFolders: 북마크바 바로 아래 개발 3개 → 제안. items는 같은 객체·같은 순서, 키는 name·items뿐", () => {
  const t = tree(many("개발", 3));
  const r = suggestNewFolders(t, {}, categories);
  assert.deepEqual(short(r), [["개발", 3]]);
  assert.deepEqual(Object.keys(r[0]).sort(), ["items", "name"]);
  r[0].items.forEach((item, i) => assert.equal(item, t.bookmarks[i]));
});

test("suggestNewFolders: 3개 미만이거나 분류되지 않으면 제안하지 않는다", () => {
  assert.deepEqual(suggestNewFolders(tree(many("개발", 2)), {}, categories), []);
  assert.deepEqual(suggestNewFolders(tree(many(null, 3)), {}, categories), []);
});

test("suggestNewFolders: 사용자 폴더 안은 대상이 아니고, 가져오기 폴더 바로 아래는 대상이다", () => {
  assert.deepEqual(suggestNewFolders(tree(many("개발", 3, "f1"), [fd("f1", "내 폴더")]), {}, categories), []);
  assert.deepEqual(short(suggestNewFolders(tree(many("개발", 3, "imp"), [fd("imp", "가져온 북마크")]), {}, categories)), [["개발", 3]]);
});

test("suggestNewFolders: manualMoves에 있는 북마크와 고르지 않은 쪽 북마크는 빠진다", () => {
  const bs = many("개발", 3);
  assert.deepEqual(suggestNewFolders(tree(bs), { manualMoves: { [bs[0].id]: "x" } }, categories), []);
  const other = many("개발", 3, "3", { rootType: "other", rootId: "3", rootChosen: false });
  assert.deepEqual(suggestNewFolders(tree(other), {}, categories), []);
});

test("suggestNewFolders: now 입력이 없어 북마크바 최근 30일 보호를 하지 않는다 (dateLastUsed가 있어도 대상)", () => {
  assert.deepEqual(short(suggestNewFolders(tree(many("개발", 3, "1", { dateLastUsed: 1 })), {}, categories)), [["개발", 3]]);
});

test("suggestNewFolders: 같은 이름 폴더는 관리자 폴더만 빼고 찾는다 (N24 suggestForNew와 같은 기준)", () => {
  const bs = () => [...many("개발", 3), ...many("동영상", 3)];
  // 다른 폴더 안 깊은 곳의 일반 폴더
  const deep = [fd("a", "상위"), fd("b", "중간", "a"), fd("c", "개발", "b")];
  assert.deepEqual(short(suggestNewFolders(tree(bs(), deep), {}, categories)), [["동영상", 3]]);
  // 관리자 폴더만 있으면 같은 이름으로 치지 않는다
  const managed = [fd("m", "개발", "9", { rootType: "managed", rootId: "9" })];
  assert.deepEqual(short(suggestNewFolders(tree(bs(), managed), {}, categories)), [["동영상", 3], ["개발", 3]]);
  // 고르지 않은 쪽 폴더는 N24도 추천하므로 같은 이름으로 친다
  const unchosen = [fd("u", "개발", "3", { rootType: "other", rootId: "3", rootChosen: false })];
  assert.deepEqual(short(suggestNewFolders(tree(bs(), unchosen), {}, categories)), [["동영상", 3]]);
});

test("suggestNewFolders: 옛 이름(aliases) \"영상\"·\"온라인 강의\" 폴더가 있으면 동영상을 제안하지 않는다 (N24와 같은 기준)", () => {
  const bs = () => [...many("동영상", 4), ...many("개발", 3)];
  // 그런 폴더가 없으면 지금처럼 제안한다
  assert.deepEqual(short(suggestNewFolders(tree(bs()), {}, categories)), [["동영상", 4], ["개발", 3]]);
  assert.deepEqual(short(suggestNewFolders(tree(bs(), [fd("v", "영상")]), {}, categories)), [["개발", 3]]);
  assert.deepEqual(short(suggestNewFolders(tree(bs(), [fd("o", "온라인 강의")]), {}, categories)), [["개발", 3]]);
  // 관리자 폴더 "영상"은 같은 이름으로 치지 않는다
  const managed = [fd("m", "영상", "9", { rootType: "managed", rootId: "9" })];
  assert.deepEqual(short(suggestNewFolders(tree(bs(), managed), {}, categories)), [["동영상", 4], ["개발", 3]]);
});

test("suggestNewFolders: 개수가 많은 순, 같으면 분류표 순서", () => {
  const t = tree([...many("쇼핑", 3), ...many("개발", 3), ...many("동영상", 4)]);
  assert.deepEqual(short(suggestNewFolders(t, {}, categories)), [["동영상", 4], ["개발", 3], ["쇼핑", 3]]);
});

test("suggestNewFolders: 우리가 만든 폴더 수만큼 상한에서 뺀다 (대상 12개 → 상한 3)", () => {
  const t = tree(
    [...many("쇼핑", 3), ...many("개발", 3), ...many("동영상", 3), ...many("학교", 3)],
    [fd("o1", "우리1"), fd("o2", "우리2"), fd("o3", "우리3")],
  );
  const all = [["학교", 3], ["동영상", 3], ["개발", 3]];
  assert.deepEqual(short(suggestNewFolders(t, {}, categories)), all);
  assert.deepEqual(short(suggestNewFolders(t, withHistory(["o1", "o2"]), categories)), [["학교", 3]]);
  assert.deepEqual(suggestNewFolders(t, withHistory(["o1", "o2", "o3"]), categories), []);
  // 지워진 폴더(tree에 없는 ID)는 세지 않는다
  assert.deepEqual(short(suggestNewFolders(t, withHistory(["x1", "x2", "x3"]), categories)), all);
  // 여러 기록에 같은 ID가 있어도 한 번만 센다
  assert.deepEqual(short(suggestNewFolders(t, withHistory(["o1"], ["o1"]), categories)), [["학교", 3], ["동영상", 3]]);
});

test("suggestNewFolders: 우리 폴더 바로 아래 북마크도 상한 계산에 들어간다", () => {
  const outside = () => Object.keys(SITES).flatMap((c) => many(c, 3));
  const folders = [fd("o1", "우리 폴더")];
  const stored = withHistory(["o1"]);
  // 27개 → 상한 3 − 우리 폴더 1 = 2
  assert.deepEqual(short(suggestNewFolders(tree(outside(), folders), stored, categories)), [["학교", 3], ["동영상", 3]]);
  // 27 + 3 = 30개 → 상한 4 − 1 = 3
  const t = tree([...outside(), ...many(null, 3, "o1")], folders);
  // v3: 온라인 강의가 없어져 셋째는 분류표 순서로 블로그·글
  assert.deepEqual(short(suggestNewFolders(t, stored, categories)), [["학교", 3], ["동영상", 3], ["블로그·글", 3]]);
});

// 정답지 100개의 location으로 트리를 만든다
function answerTree() {
  const parentOf = {
    "북마크바": "1",
    "가져온 북마크": "f-imp",
    "가져온 북마크/자취템": "f-ja",
    "졸업프로젝트": "f-jol",
    "알바·취준": "f-al",
  };
  const bookmarks = answerKey.map((a) => {
    assert.ok(Object.hasOwn(parentOf, a.location), a.location);
    return { id: String(a.id), title: a.title, url: a.url, parentId: parentOf[a.location], rootType: "bar", rootId: "1", rootChosen: true };
  });
  const folders = [fd("f-imp", "가져온 북마크"), fd("f-jol", "졸업프로젝트"), fd("f-al", "알바·취준"), fd("f-ja", "자취템", "f-imp")];
  return tree(bookmarks, folders);
}

test("suggestNewFolders: 정답지 100개 → makePlan과 같은 폴더, 우리 폴더가 있으면 그만큼 줄어든다", () => {
  const t = answerTree();
  const r = short(suggestNewFolders(t, {}, categories));
  // v3: 영상·온라인 강의가 동영상 하나로 합쳐져(21개) 맨 앞에 오고, 61번(developer.chrome.com)이 개발이 되어 개발 11개, 다섯째는 커뮤니티
  assert.deepEqual(r, [["동영상", 21], ["학교", 12], ["개발", 11], ["블로그·글", 10], ["커뮤니티", 8]]);
  const plan = makePlan(getTargets(t, {}, {}, 0), categories);
  assert.deepEqual(r, plan.folders.map((f) => [f.name, f.items.length]));

  const names = (stored) => suggestNewFolders(t, stored, categories).map((x) => x.name);
  assert.deepEqual(names(withHistory(["f-jol", "f-al"])), ["동영상", "학교", "개발"]);
  assert.deepEqual(names(withHistory(["f-jol", "f-al", "f-ja", "f-imp"])), ["동영상", "학교"]);
});

test("suggestNewFolders: 같은 입력이면 같은 결과이고 입력을 바꾸지 않는다", () => {
  const t = answerTree();
  const stored = { ...withHistory(["f-jol"]), manualMoves: { 1: "x" } };
  const tBefore = structuredClone(t);
  const sBefore = structuredClone(stored);
  const first = JSON.stringify(suggestNewFolders(t, stored, categories));
  const second = JSON.stringify(suggestNewFolders(t, stored, categories));
  assert.equal(first, second);
  assert.deepEqual(t, tBefore);
  assert.deepEqual(stored, sBefore);
});

// ===== N21 pickPinCandidates (#58) =====

// 시각은 Date.now() 대신 고정값을 쓴다
const NOW = Date.UTC(2026, 10, 12);
const DAY = 24 * 60 * 60 * 1000;

// 가짜 북마크와 저장 값
const pinBm = (id, url, extra = {}) => ({ id, title: id, url, parentId: "1", index: 0, dateAdded: NOW - 400 * DAY, ...extra });
const stored = (lastOpenedByUs = {}, pinned = []) => ({ pinned, lastOpenedByUs, dismissed: {}, handledNew: [] });
const ids = (r) => r.map((b) => b.id);
const top = (...urls) => urls.map((url) => ({ url, title: url }));

// 기본 입력 (tests/console-checks.md C-N21과 같다)
const BMS = [
  pinBm("g1", "https://github.com/a"),
  pinBm("y1", "https://www.youtube.com/x"),
  pinBm("n1", "https://naver.com/"),
  pinBm("c1", "https://www.coupang.com/"),
  pinBm("t1", "https://a.tistory.com/1"),
  pinBm("i1", "https://www.inflearn.com/"),
  pinBm("z1", "https://zz.example/"),
];
const OPENED = { g1: NOW - 5 * DAY, n1: NOW - 1 * DAY, c1: NOW - 3 * DAY, t1: NOW - 10 * DAY, i1: NOW - 20 * DAY };
const TOP = top("https://youtube.com/", "chrome-extension://abc/newtab.html", "https://github.com/");

test("F09-03 자주 방문한 사이트와 호스트가 같은 것 먼저, 모자라면 최근에 연 순, 최대 5개", () => {
  assert.deepEqual(ids(pick(BMS, TOP, stored(OPENED))), ["y1", "g1", "n1", "c1", "t1"]);
});

test("F09-08 자주 방문한 사이트가 비면 최근에 연 순만", () => {
  assert.deepEqual(ids(pick(BMS, [], stored(OPENED))), ["n1", "c1", "g1", "t1", "i1"]);
});

test("F09-09 고를 것이 없으면 빈 배열", () => {
  assert.deepEqual(pick(BMS, [], stored()), []);
  assert.deepEqual(pick(BMS, top("https://none.example/"), stored()), []);
  assert.deepEqual(pick([], TOP, stored(OPENED)), []);
});

test("입력이 빠져도 오류 없이 배열", () => {
  assert.deepEqual(pick(BMS, undefined, undefined), []);
  assert.deepEqual(pick(undefined, undefined, undefined), []);
  assert.deepEqual(ids(pick(BMS, null, { lastOpenedByUs: { n1: 1 } })), ["n1"]);
});

test("연 적 없어도 자주 방문한 사이트와 호스트가 같으면 후보", () => {
  assert.deepEqual(ids(pick(BMS, top("https://zz.example/home"), stored())), ["z1"]);
});

test("호스트 비교: 하위 도메인은 다른 사이트, www.·대소문자 무시, 포트는 보지 않음", () => {
  const list = [pinBm("a", "https://a.tistory.com/1"), pinBm("b", "https://WWW.Example.com/x"), pinBm("p", "http://localhost:8080/")];
  assert.deepEqual(ids(pick(list, top("https://tistory.com/"), stored())), []);
  assert.deepEqual(ids(pick(list, top("https://example.com/"), stored())), ["b"]);
  assert.deepEqual(ids(pick(list, top("http://localhost:3000/"), stored())), ["p"]);
});

test("http·https가 아닌 주소와 잘못된 topSites 항목은 건너뛴다", () => {
  const list = [pinBm("e", "chrome-extension://abc/newtab.html"), pinBm("f", "file:///C:/a.html"), pinBm("g", "https://github.com/")];
  const sites = [{ url: "chrome-extension://abc/newtab.html" }, { url: "file:///C:/a.html" }, { url: "아무거나" }, {}, null, { url: "https://github.com/" }];
  assert.deepEqual(ids(pick(list, sites, stored())), ["g"]);
});

test("자주 방문한 사이트 단계(①)에서는 사이트 하나에 북마크 하나. 같은 호스트가 여럿이면 최근에 연 것, 나머지는 ②단계(최근에 연 순)에서 다시 들어올 수 있다", () => {
  const list = [pinBm("g1", "https://github.com/a"), pinBm("g2", "https://github.com/b"), pinBm("g3", "https://github.com/c"), pinBm("n1", "https://naver.com/")];
  const opened = { g1: NOW - 9 * DAY, g2: NOW - 2 * DAY, n1: NOW - 5 * DAY };
  assert.deepEqual(ids(pick(list, top("https://github.com/"), stored(opened))), ["g2", "n1", "g1"]);
  assert.deepEqual(ids(pick(list, top("https://github.com/", "https://www.github.com/x"), stored())), ["g1"]);
});

test("자주 방문한 사이트로 5개가 차면 최근에 연 것은 넣지 않는다", () => {
  const list = ["a", "b", "c", "d", "e", "f"].map((x) => pinBm(x, `https://${x}.example/`));
  const sites = top(...["f", "e", "d", "c", "b", "a"].map((x) => `https://${x}.example/`));
  assert.deepEqual(ids(pick(list, sites, stored({ a: NOW }))), ["f", "e", "d", "c", "b"]);
});

test("F04-03 dateLastUsed도 연 시각으로 보고, 둘 다 있으면 더 최근 값", () => {
  const list = [
    pinBm("bar", "https://a.example/", { dateLastUsed: NOW - 1 * DAY }),
    pinBm("ours", "https://b.example/"),
    pinBm("both", "https://c.example/", { dateLastUsed: NOW - 30 * DAY }),
  ];
  assert.deepEqual(ids(pick(list, [], stored({ ours: NOW - 2 * DAY, both: NOW - 3 * DAY }))), ["bar", "ours", "both"]);
  assert.deepEqual(ids(pick(list, [], stored())), ["bar", "both"]);
});

test("연 시각이 같으면 입력 순서", () => {
  const list = [pinBm("x", "https://x.example/"), pinBm("y", "https://y.example/"), pinBm("z", "https://z.example/")];
  assert.deepEqual(ids(pick(list, [], stored({ z: 5, y: 5, x: 5 }))), ["x", "y", "z"]);
});

test("이미 고정한 것, javascript: 북마크, 같은 id의 두 번째는 뺀다", () => {
  const list = [
    pinBm("p", "https://p.example/"),
    pinBm("js", " JavaScript:alert(1)"),
    pinBm("a", "https://a.example/"),
    pinBm("a", "https://a.example/dup"),
  ];
  const r = pick(list, top("https://p.example/"), stored({ p: NOW, js: NOW, a: NOW - 1 * DAY }, ["p"]));
  assert.deepEqual(ids(r), ["a"]);
  assert.equal(r[0].url, "https://a.example/");
});

test("입력 객체를 그대로 담고, 입력을 바꾸지 않고, 같은 입력은 같은 결과", () => {
  const s = stored(OPENED);
  const before = JSON.stringify([BMS, TOP, s]);
  const r = pick(BMS, TOP, s);
  assert.equal(r[0], BMS[1]);
  assert.equal(JSON.stringify([BMS, TOP, s]), before);
  assert.deepEqual(ids(pick(BMS, TOP, s)), ids(r));
});

// ---- folderMoveTargets (F03-10·11, 폴더 우클릭 메뉴의 "폴더로 이동") ----
// 북마크바(1) ─ 공부(10) ─ 자료구조(11) ─ 트리(12)
//            │          └ 알고리즘(13)
//            └ 취미(20)
// 기타 북마크(2) ─ 보관(30)
// 모바일(3) ─ 폰(40)
// 회사(90, 관리자) ─ 공지(91) · 두 번째 기타(80, 고르지 않은 쪽) ─ 옛 폴더(81)
function moveTree() {
  const f = (id, title, parentId, index, rootId, extra = {}) => ({
    id, title, parentId, index, rootId, rootType: { 1: "bar", 2: "other", 3: "mobile", 90: "managed", 80: "other" }[rootId], rootChosen: true, ...extra,
  });
  return {
    roots: { bar: { id: "1", title: "북마크바" }, other: { id: "2", title: "기타 북마크" }, mobile: { id: "3", title: "모바일 북마크" } },
    bookmarks: [],
    // 일부러 순서를 섞어 둔다 (index로 정렬하는지 본다)
    folders: [
      f("20", "취미", "1", 1, "1"),
      f("13", "알고리즘", "10", 1, "1"),
      f("10", "공부", "1", 0, "1"),
      f("12", "트리", "11", 0, "1"),
      f("11", "자료구조", "10", 0, "1"),
      f("30", "보관", "2", 0, "2"),
      f("40", "폰", "3", 0, "3"),
      f("91", "공지", "90", 0, "90"),
      f("81", "옛 폴더", "80", 0, "80", { rootChosen: false }),
    ],
  };
}
const brief = (r) => r.map((x) => `${"-".repeat(x.depth)}${x.title}${x.current ? "*" : ""}`);

test("folderMoveTargets: 자기와 그 안의 하위 폴더를 모두 뺀다", () => {
  const r = folderMoveTargets(moveTree(), "10");
  const ids = r.map((x) => x.id);
  for (const gone of ["10", "11", "12", "13"]) assert.ok(!ids.includes(gone), gone);
  assert.deepEqual(brief(r), ["북마크바*", "-취미", "기타 북마크", "-보관", "모바일 북마크", "-폰"]);
});

test("folderMoveTargets: 깊이·순서는 북마크바 → 기타 → 모바일, index 순 깊이 우선", () => {
  assert.deepEqual(brief(folderMoveTargets(moveTree(), "20")), [
    "북마크바*", "-공부", "--자료구조", "---트리", "--알고리즘", "기타 북마크", "-보관", "모바일 북마크", "-폰",
  ]);
  // 하위 폴더(트리)를 옮길 때: 부모(자료구조)가 지금 폴더
  assert.deepEqual(brief(folderMoveTargets(moveTree(), "12")), [
    "북마크바", "-공부", "--자료구조*", "--알고리즘", "-취미", "기타 북마크", "-보관", "모바일 북마크", "-폰",
  ]);
});

test("folderMoveTargets: 관리자 폴더와 고르지 않은 쪽은 목적지에 없다", () => {
  const ids = folderMoveTargets(moveTree(), "11").map((x) => x.id);
  assert.ok(!ids.includes("90") && !ids.includes("91"));
  assert.ok(!ids.includes("80") && !ids.includes("81"));
});

test("folderMoveTargets: current는 지금 부모 하나에만 true", () => {
  const r = folderMoveTargets(moveTree(), "30");
  assert.deepEqual(r.filter((x) => x.current).map((x) => x.id), ["2"]);
  // 고르지 않은 쪽의 폴더는 부모가 목록에 없어 current가 없다. 고른 쪽으로는 옮길 수 있다
  const lost = folderMoveTargets(moveTree(), "81");
  assert.equal(lost.filter((x) => x.current).length, 0);
  assert.ok(lost.some((x) => x.id === "1"));
});

test("folderMoveTargets: 없는 폴더·최상위 폴더·관리자 폴더·빈 입력이면 빈 배열", () => {
  assert.deepEqual(folderMoveTargets(moveTree(), "999"), []);
  assert.deepEqual(folderMoveTargets(moveTree(), "1"), []);
  assert.deepEqual(folderMoveTargets(moveTree(), "91"), []);
  assert.deepEqual(folderMoveTargets(moveTree(), null), []);
  assert.deepEqual(folderMoveTargets(null, "10"), []);
  assert.deepEqual(folderMoveTargets({}, "10"), []);
});

test("folderMoveTargets: ID는 숫자로 줘도 찾고, 입력을 바꾸지 않는다", () => {
  const t = moveTree();
  const before = JSON.stringify(t);
  assert.deepEqual(folderMoveTargets(t, 12), folderMoveTargets(t, "12"));
  assert.equal(JSON.stringify(t), before);
});

// makePlan pin 경계. 카테고리마다 2개씩(개발 1·블로그·글 1·동영상 2·쇼핑 2·취업 2·금융 2·여행 2). 제목은 키워드에 걸리지 않게 "가"
const PIN_URLS = [
  "https://github.com/a", "https://velog.io/@a/1", "https://www.youtube.com/watch?v=1", "https://www.netflix.com/",
  "https://www.coupang.com/", "https://www.musinsa.com/", "https://www.saramin.co.kr/", "https://www.jobkorea.co.kr/",
  "https://toss.im/", "https://www.kbstar.com/", "https://www.koreanair.com/", "https://www.agoda.com/",
];
const pinInput = (urls) => urls.map((url, i) => ({ id: "p" + (i + 1), title: "가", url }));

// sample-20이 v3에서 동영상 4 폴더 세트가 되어, noGroup은 이 가짜 입력으로 확인한다(12/2)
test("makePlan: 10개 이상이어도 3개 이상 모인 카테고리가 없으면 pin noGroup (F05-09)", () => {
  assert.deepEqual(makePlan(pinInput(PIN_URLS), categories), { type: "pin", reason: "noGroup" });
});

// sample-20이 v3에서 동영상 4 폴더 세트가 되어, pin 경계는 이 가짜 입력으로도 확인한다(12/2)
test("makePlan: 정리 대상이 10개 미만이면 pin tooFew (F05-09)", () => {
  assert.deepEqual(makePlan(pinInput(PIN_URLS.slice(0, 9)), categories), { type: "pin", reason: "tooFew" });
});

// noGroup 입력에서 개발 하나를 3개로 늘리면 폴더가 생기는지 본다(12/2, sample-20 대신 쓰는 가짜 입력)
test("makePlan: 같은 카테고리가 3개가 되면 폴더가 생긴다 (F05-05 경계)", () => {
  const urls = [...PIN_URLS.slice(0, 10), "https://stackoverflow.com/q/1", "https://www.acmicpc.net/"];
  const plan = makePlan(pinInput(urls), categories);
  assert.equal(plan.type, "folders");
  assert.deepEqual(plan.folders.map((f) => f.name), ["개발"]);
  assert.equal(plan.folders[0].items.length, 3);
  assert.equal(plan.rest, 9);
});
