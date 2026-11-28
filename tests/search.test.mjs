// extension/js/search.js 테스트 (팀원 D · 이슈 #18)
// 실행: node --test "tests/*.test.mjs"   (Node 20 이상. 따옴표가 필요하다)
// search.js의 searchBookmarks·rankBookmarkHits는 크롬 API를 쓰지 않으므로 바로 확인한다.
// 웹 검색창 아래 패널의 화면 확인은 tests/console-checks.md C-N27과 "웹 검색창 아래 북마크 패널" 수동 확인

import { test } from "node:test";
import assert from "node:assert/strict";
import { searchBookmarks, rankBookmarkHits } from "../extension/js/search.js";

function bm(id, title, url, extra = {}) {
  return { id, title, url, parentId: "1", ...extra };
}

const ids = (list) => list.map((bookmark) => bookmark.id);

test("빈 입력이나 공백뿐이면 빈 배열", () => {
  const list = [bm("1", "GitHub", "https://github.com/")];
  assert.deepEqual(rankBookmarkHits("", list), []);
  assert.deepEqual(rankBookmarkHits("   ", list), []);
  assert.deepEqual(rankBookmarkHits(undefined, list), []);
  assert.deepEqual(rankBookmarkHits("git", undefined), []);
});

test("대소문자를 가리지 않는다 (F14-01)", () => {
  const list = [bm("1", "GitHub 저장소", "https://github.com/a"), bm("2", "쿠팡", "https://www.coupang.com/")];
  assert.deepEqual(ids(rankBookmarkHits("GITHUB", list)), ["1"]);
  assert.deepEqual(ids(rankBookmarkHits("github", list)), ["1"]);
  assert.deepEqual(ids(rankBookmarkHits("  CoUpAnG ", list)), ["2"]);
});

test("제목에서 찾은 것 먼저, 주소에서만 찾은 것 뒤", () => {
  const list = [
    bm("1", "메일", "https://mail.naver.com/"),          // 주소만
    bm("2", "네이버 naver 지도", "https://map.naver.com/"), // 제목
    bm("3", "쿠팡", "https://www.coupang.com/"),          // 없음
    bm("4", "블로그", "https://blog.naver.com/x"),         // 주소만
    bm("5", "NAVER 뉴스", "https://news.example.com/"),   // 제목
  ];
  assert.deepEqual(ids(rankBookmarkHits("naver", list)), ["2", "5", "1", "4"]);
});

test("같은 묶음 안에서는 입력 순서(최신순)를 그대로 지킨다", () => {
  const list = [
    bm("c", "채용 공고 C", "https://c.example/"),
    bm("u2", "공고", "https://jobs.example/채용/2"),
    bm("a", "채용 A", "https://a.example/"),
    bm("u1", "모음", "https://jobs.example/채용/1"),
    bm("b", "OO그룹 채용", "https://b.example/"),
  ];
  assert.deepEqual(ids(rankBookmarkHits("채용", list)), ["c", "a", "b", "u2", "u1"]);
  // 같은 입력은 같은 결과, 입력 배열은 바꾸지 않는다
  const before = ids(list);
  rankBookmarkHits("채용", list);
  assert.deepEqual(ids(list), before);
});

test("폴더 안 북마크도 찾는다 (F14-02)", () => {
  const list = [
    bm("1", "사람인", "https://www.saramin.co.kr/", { parentId: "f1", folderTitle: "취업" }),
    bm("2", "원티드 채용", "https://www.wanted.co.kr/", { parentId: "f2", folderTitle: "취업/IT" }),
    bm("3", "쿠팡", "https://www.coupang.com/", { parentId: "1" }),
  ];
  const hits = rankBookmarkHits("saramin", list);
  assert.deepEqual(ids(hits), ["1"]);
  assert.equal(hits[0].folderTitle, "취업");
  assert.deepEqual(ids(rankBookmarkHits("원티드", list)), ["2"]);
});

test("찾는 북마크는 searchBookmarks(N27)와 같고 순서만 다르다", () => {
  const list = [
    bm("1", "x", "https://git.example/"),
    bm("2", "GitLab", "https://gitlab.com/"),
    bm("3", "제목 없음", ""),
    bm("4", "", "https://github.com/"),
  ];
  const ranked = ids(rankBookmarkHits("git", list));
  const found = ids(searchBookmarks("git", list));
  assert.deepEqual([...ranked].sort(), [...found].sort());
  assert.deepEqual(ranked, ["2", "1", "4"]);
});
