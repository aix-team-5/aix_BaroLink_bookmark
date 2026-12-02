// extension/js/classify.js 테스트 (팀원 B · 이슈 #7)
// 실행: node --test "tests/*.test.mjs"   (Node 20 이상. 따옴표가 필요하다)
// classify.js는 크롬 API를 쓰지 않으므로 진짜 categories.json과 정답지로 바로 확인한다.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { classify, measure, suggestForNew } from "../extension/js/classify.js";

const categories = JSON.parse(readFileSync(new URL("../extension/data/categories.json", import.meta.url), "utf8"));
const answerKey = JSON.parse(readFileSync(new URL("./answer-key-100.json", import.meta.url), "utf8"));

const GITHUB = { id: "1", url: "https://github.com/", title: "GitHub" };
const DEV = classify(GITHUB, categories).category;

test("measure: 정답지 100개 → 적용률 0.99, 정확도 1, 틀린 것 없음 (answer-key-100.md 목표)", () => {
  // v3: 새 카테고리로 null이던 10줄 중 9줄이 분류되고(58번 localhost만 남음), 61번 developer.chrome.com이 분류표에 들어와 틀린 것이 없어짐
  const { coverage, accuracy, wrong } = measure(answerKey, answerKey, categories);
  assert.equal(coverage, 0.99);
  assert.equal(accuracy, 1);
  assert.deepEqual(wrong.map((w) => w.id), []);
});

test("classify: http·https가 아닌 주소는 제목 키워드가 맞아도 분류하지 않는다", () => {
  const title = "개발 코딩 쇼핑 GitHub";
  for (const url of ["chrome://settings", "javascript:alert(1)", "file:///C:/a.html", "chrome-extension://abc/x.html", "ftp://github.com/", "about:blank", "주소 아님"]) {
    assert.deepEqual(classify({ url, title }, categories), { category: null }, url);
  }
});

test("classify: http와 https는 같은 결과", () => {
  assert.deepEqual(classify({ url: "http://github.com/x", title: "" }, categories), classify({ url: "https://github.com/", title: "" }, categories));
});

test("suggestForNew: 분류된 카테고리와 이름이 같은 폴더를 추천하고, 없으면 null (N24, F10-07)", () => {
  const folders = [
    { id: "f1", title: DEV, rootType: "bar" },
    { id: "f3", title: "다른 이름", rootType: "bar" },
  ];
  const newBookmarks = [
    GITHUB,
    { id: "2", url: "https://namu.wiki/", title: "나무위키" }, // v3부터 뉴스·지식. 같은 이름 폴더가 없어 null
    { id: "3", url: "https://example.invalid/", title: "아무거나" }, // 분류 안 됨
    { id: "4", url: "chrome://settings", title: "개발 설정" }, // http·https 아님
  ];
  assert.deepEqual(suggestForNew(newBookmarks, folders, categories), [
    { bookmarkId: "1", folderId: "f1" },
    { bookmarkId: "2", folderId: null },
    { bookmarkId: "3", folderId: null },
    { bookmarkId: "4", folderId: null },
  ]);
});

test("suggestForNew: 같은 이름 폴더가 여럿이면 앞의 것, 관리자 폴더는 추천하지 않는다", () => {
  const folders = [
    { id: "m1", title: DEV, rootType: "managed" },
    { id: "f1", title: DEV, rootType: "bar" },
    { id: "f2", title: DEV, rootType: "other" },
  ];
  assert.deepEqual(suggestForNew([GITHUB], folders, categories), [{ bookmarkId: "1", folderId: "f1" }]);
  assert.deepEqual(suggestForNew([GITHUB], [folders[0]], categories), [{ bookmarkId: "1", folderId: null }]);
});

test("suggestForNew: 폴더 이름이 다르거나 폴더가 없으면 null, 새 북마크가 없으면 빈 배열", () => {
  assert.deepEqual(suggestForNew([GITHUB], [{ id: "f1", title: `${DEV} 공부`, rootType: "bar" }], categories), [{ bookmarkId: "1", folderId: null }]);
  assert.deepEqual(suggestForNew([GITHUB], [], categories), [{ bookmarkId: "1", folderId: null }]);
  assert.deepEqual(suggestForNew([], [{ id: "f1", title: DEV, rootType: "bar" }], categories), []);
});

// v3: 영상·온라인 강의가 동영상으로 합쳐졌다. 1.x로 정리한 폴더 이름(aliases)도 동영상 폴더로 본다
const YOUTUBE = { id: "y", url: "https://www.youtube.com/watch?v=1", title: "강의 영상" };
const INFLEARN = { id: "i", url: "https://www.inflearn.com/course/x", title: "인프런 강의" };

test("suggestForNew: 옛 이름(aliases) \"영상\" 폴더만 있으면 동영상 북마크를 그 폴더로", () => {
  const folders = [{ id: "v1", title: "영상", rootType: "bar" }];
  assert.deepEqual(suggestForNew([YOUTUBE, INFLEARN], folders, categories), [
    { bookmarkId: "y", folderId: "v1" },
    { bookmarkId: "i", folderId: "v1" },
  ]);
});

test("suggestForNew: \"동영상\"과 \"영상\"이 둘 다 있으면 카테고리 이름(동영상)이 먼저, 폴더 순서와 상관없이", () => {
  const folders = [
    { id: "v1", title: "영상", rootType: "bar" },
    { id: "v2", title: "동영상", rootType: "other" },
  ];
  assert.deepEqual(suggestForNew([YOUTUBE], folders, categories), [{ bookmarkId: "y", folderId: "v2" }]);
});

test("suggestForNew: \"온라인 강의\" 폴더만 있어도 찾고, \"영상\"이 있으면 영상이 먼저(aliases 순서)", () => {
  const lecture = { id: "o1", title: "온라인 강의", rootType: "bar" };
  assert.deepEqual(suggestForNew([INFLEARN], [lecture], categories), [{ bookmarkId: "i", folderId: "o1" }]);
  const both = [lecture, { id: "v1", title: "영상", rootType: "other" }];
  assert.deepEqual(suggestForNew([INFLEARN], both, categories), [{ bookmarkId: "i", folderId: "v1" }]);
});

test("suggestForNew: 관리자 폴더 \"영상\"은 고르지 않는다", () => {
  const managed = [{ id: "m1", title: "영상", rootType: "managed" }];
  assert.deepEqual(suggestForNew([YOUTUBE], managed, categories), [{ bookmarkId: "y", folderId: null }]);
  const withLecture = [...managed, { id: "o1", title: "온라인 강의", rootType: "bar" }];
  assert.deepEqual(suggestForNew([YOUTUBE], withLecture, categories), [{ bookmarkId: "y", folderId: "o1" }]);
});

test("suggestForNew: 입력 순서를 지키고 입력을 바꾸지 않는다", () => {
  const newBookmarks = [
    { id: "3", url: "https://example.invalid/", title: "아무거나" },
    GITHUB,
  ];
  const before = JSON.stringify(newBookmarks);
  const result = suggestForNew(newBookmarks, [{ id: "f1", title: DEV, rootType: "bar" }], categories);
  assert.deepEqual(result.map((r) => r.bookmarkId), ["3", "1"]);
  assert.equal(JSON.stringify(newBookmarks), before);
});

// ===== 분류표 주소 전체 샘플 (tests/sample-sites.html, .github/scripts/make-sites-sample.mjs가 만든다) =====
const sitesKey = JSON.parse(readFileSync(new URL("./answer-key-sites.json", import.meta.url), "utf8"));

test("sample-sites: 분류표의 모든 주소가 자기 카테고리로 간다", () => {
  // 더 긴 주소가 이기는 규칙 때문에 어떤 주소가 다른 카테고리로 끌려가면 여기서 잡힌다
  const { coverage, accuracy, wrong } = measure(sitesKey, sitesKey, categories);
  assert.deepEqual(wrong.map((w) => `${w.url} → ${w.category} (정답 ${w.answer})`), []);
  assert.equal(accuracy, 1);
  assert.equal(coverage, (sitesKey.length - categories.noCategorySites.length) / sitesKey.length);
});

test("sample-sites: 분류표와 샘플이 맞다", () => {
  const hosts = sitesKey.map((k) => new URL(k.url).hostname).sort();
  const sites = [...categories.categories.flatMap((c) => c.sites), ...categories.noCategorySites].sort();
  assert.deepEqual(hosts, sites, "분류표를 고쳤으면 node .github/scripts/make-sites-sample.mjs를 다시 돌린다");
});
