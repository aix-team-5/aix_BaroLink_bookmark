// 분류표(categories.json)의 주소를 하나씩 북마크로 만든 샘플 세트를 만든다.
// 쓰는 법: node .github/scripts/make-sites-sample.mjs
// 만드는 파일: tests/sample-sites.html (크롬 "북마크 가져오기"용), tests/answer-key-sites.json (정답지, measure 형식)
// 북마크를 "북마크바" 폴더로 감싸지 않는다. 감싸면 북마크가 이미 있는 프로필에 가져올 때 크롬이
// "가져온 북마크" 안에 "북마크바" 하위 폴더를 만들고, 그 안은 사용자 폴더라 정리 대상에서 빠진다(F05-04).
// 감싸지 않으면 빈 프로필이든 아니든 768개가 모두 "가져온 북마크" 바로 아래에 들어가 정리 대상이 된다.
// 분류표를 고치면 다시 돌린다. 같은 분류표면 항상 같은 파일이 나온다(날짜·순서 고정).

import { readFileSync, writeFileSync } from "node:fs";

const table = JSON.parse(readFileSync("extension/data/categories.json", "utf8"));

// 첫 화면(/)이 원래 404인 주소는 실제 페이지 경로를 붙인다 (check-sites.mjs와 같은 이유)
const PATHS = { "v.daum.net": "/v/20261202143125051" };

const rows = [];
for (const c of table.categories) for (const site of c.sites) rows.push({ site, answer: c.name, group: c.name });
for (const site of table.noCategorySites ?? []) rows.push({ site, answer: null, group: "분류하지 않는 사이트" });

// 카테고리가 섞이도록 고정된 순서로 섞는다 (실제 북마크바처럼). 시드가 같으면 결과도 같다
let seed = 20261202;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
for (let i = rows.length - 1; i > 0; i--) {
  const j = Math.floor(rand() * (i + 1));
  [rows[i], rows[j]] = [rows[j], rows[i]];
}

// 저장일: 2024-01-01부터 12시간씩(768개면 2025년 1월까지). 모두 30일 넘게 지난 날짜라 "잊고 있던 북마크" 후보이기도 하다
const BASE = Date.UTC(2024, 0, 1) / 1000;
const STEP = 12 * 3600;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const key = rows.map((r, i) => ({
  id: i + 1,
  title: r.site,
  url: `https://${r.site}${PATHS[r.site] ?? "/"}`,
  answer: r.answer,
  uncertain: null,
  location: "가져온 북마크",
  target: true,
}));

const html = [
  "<!DOCTYPE NETSCAPE-Bookmark-file-1>",
  "<!-- 분류표 주소 전체 샘플. .github/scripts/make-sites-sample.mjs가 만든다. 손으로 고치지 않는다 -->",
  '<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">',
  "<TITLE>Bookmarks</TITLE>",
  "<H1>Bookmarks</H1>",
  "<DL><p>",
  ...key.map((k, i) => `    <DT><A HREF="${esc(k.url)}" ADD_DATE="${BASE + i * STEP}">${esc(k.title)}</A>`),
  "</DL><p>",
  "",
].join("\n");

writeFileSync("tests/sample-sites.html", html);
writeFileSync("tests/answer-key-sites.json", JSON.stringify(key, null, 2) + "\n");

const count = {};
for (const r of rows) count[r.group] = (count[r.group] ?? 0) + 1;
console.log(`북마크 ${rows.length}개 → tests/sample-sites.html, tests/answer-key-sites.json`);
console.log(Object.entries(count).map(([k, v]) => `${k} ${v}`).join(" · "));
