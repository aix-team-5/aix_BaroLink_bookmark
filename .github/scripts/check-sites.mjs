// 분류표 주소가 실제로 있는지 확인한다. 담당: 팀원 B · 이슈 #10
// 실행: node .github/scripts/check-sites.mjs            → 분류표의 모든 주소를 확인하고 docs/category-site-check.md를 다시 쓴다
//       node .github/scripts/check-sites.mjs a.com b.kr  → 적은 주소만 확인해 화면에 보여 준다 (파일은 쓰지 않는다)
// 손으로 돌리는 도구다. 사이트 사정(봇 차단, 점검)에 따라 결과가 바뀌므로 PR 자동 검사(check.yml)에는 넣지 않는다.
// Node 18 이상에 들어 있는 fetch와 dns만 쓴다 (패키지 없음).
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { lookup } from "node:dns/promises";

const TABLE = "extension/data/categories.json";
const REPORT = "docs/category-site-check.md";
const CONCURRENCY = 16;
const TIMEOUT = 10_000;
const BODY_LIMIT = 20 * 1024;
const USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

// 200이어도 "없는 페이지"를 보여 주는 경우(soft 404)와 도메인 매물을 잡는 문구. 대소문자는 보지 않는다
const DEAD_PHRASES = [
  "페이지를 찾을 수 없", "존재하지 않는 페이지", "요청하신 페이지", "서비스가 종료", "서비스 종료", "운영을 종료",
  "page not found", "404 not found", "this page doesn't exist", "this site can't be reached",
  "domain is for sale", "buy this domain", "this domain may be for sale", "parked", "도메인 판매", "hugedomains", "sedo",
];

// 첫 화면이 원래 없는 주소(기사·글 주소만 쓰는 곳)는 첫 화면 대신 이 경로로 확인한다. 경로가 사라지면 새 것으로 바꾼다
const SAMPLE_PATHS = {
  "v.daum.net": "/v/20261202143125051", // 다음 뉴스 기사 주소. 첫 화면(/)은 404
};

const EXISTS = "있음";
const GONE = "없음";
const CHECK = "확인 필요";

// 같은 호스트이거나 그 하위 주소인가 (www.는 떼고 비교)
const bare = (host) => host.toLowerCase().replace(/^www\./, "");
const sameSite = (finalHost, host) => bare(finalHost) === host || bare(finalHost).endsWith("." + host);

// ① DNS. 호스트와 www.호스트를 둘 다 못 찾으면 없음. 찾기 자체가 실패(시간 초과 등)하면 확인 필요
async function resolveDns(host) {
  const errors = [];
  for (const name of [host, "www." + host]) {
    try {
      await lookup(name);
      return { ok: true };
    } catch (e) {
      errors.push(e.code);
    }
  }
  const notFound = errors.every((code) => code === "ENOTFOUND" || code === "ENODATA");
  return { ok: false, notFound, detail: `DNS ${[...new Set(errors)].join("/")}` };
}

// 응답 본문을 앞부분만 읽는다. 문자 인코딩은 Content-Type이나 <meta charset>을 따른다 (EUC-KR 사이트가 있다)
async function readHead(res) {
  const reader = res.body?.getReader();
  if (!reader) return "";
  const chunks = [];
  let size = 0;
  while (size < BODY_LIMIT * 4) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.length;
  }
  reader.cancel().catch(() => {});
  const bytes = Buffer.concat(chunks);
  const ascii = bytes.toString("latin1");
  const charset = (res.headers.get("content-type")?.match(/charset=([\w-]+)/i) ?? ascii.match(/<meta[^>]+charset=["']?([\w-]+)/i))?.[1] ?? "utf-8";
  try {
    return new TextDecoder(charset.toLowerCase()).decode(bytes);
  } catch {
    return new TextDecoder("utf-8").decode(bytes);
  }
}

// GET 한 번. 리다이렉트를 따라간다. 네트워크 오류면 { error }
async function get(url) {
  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(TIMEOUT),
      headers: { "User-Agent": USER_AGENT, "Accept": "text/html,application/xhtml+xml,*/*;q=0.8", "Accept-Language": "ko-KR,ko;q=0.9,en;q=0.8" },
    });
    let text = "";
    let bodyFailed = false;
    try {
      text = await readHead(res);
    } catch {
      // 본문을 읽다가 시간이 다 되어도 상태 코드는 쓸 수 있다. 다만 빈 본문과 구별해, 본문 문구를 봐야 하는 응답은 확인 필요로 둔다
      bodyFailed = true;
    }
    return { status: res.status, finalUrl: res.url, text, bodyFailed };
  } catch (e) {
    const cause = e.cause?.code ?? e.cause?.name ?? e.name;
    return { error: cause === "TimeoutError" || e.name === "TimeoutError" ? "시간 초과" : `연결 실패(${cause})` };
  }
}

// 보고서에 적을 최종 주소. 로그인 주소처럼 긴 물음표 뒤(?…)는 뺀다
const shortUrl = (url) => url.replace(/[?#].*$/, "");

// ③ 본문 확인: <title>과 본문 앞 20KB에서 문구를 찾는다
// <script>·<style> 안의 코드는 본문이 아니므로 뺀다 ("mousedown"이 "sedo"에 걸리는 것을 막는다)
// 영문 문구는 단어 단위로 찾는다 ("parked"가 "unparked"에 걸리지 않게)
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const PHRASE_PATTERNS = DEAD_PHRASES.map((phrase) => ({
  phrase,
  re: /^[\x20-\x7e]+$/.test(phrase) ? new RegExp(`\\b${escape(phrase)}\\b`, "i") : new RegExp(escape(phrase), "i"),
}));
function deadPhrase(text) {
  const title = text.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "";
  const body = text.slice(0, BODY_LIMIT).replace(/<(script|style)\b[\s\S]*?(<\/\1>|$)/gi, " ").replace(/<!--[\s\S]*?-->/g, " ");
  const haystack = title + "\n" + body;
  return PHRASE_PATTERNS.find(({ re }) => re.test(haystack))?.phrase ?? null;
}

// 주소 하나를 판정한다 → { result, detail }
async function checkHost(host) {
  const dns = await resolveDns(host);
  if (!dns.ok) return { result: dns.notFound ? GONE : CHECK, detail: dns.detail };

  // ② 접속. https://호스트/ → https://www.호스트/ → http://호스트/ 순서. 정상·401/403/405/429 응답이 오면 그 응답으로 판정하고,
  // 없음(404·410)이나 5xx, 연결 실패면 다음 주소를 시도해 본다. 시도한 결과는 모두 모아 detail에 적는다
  const tried = [];
  let allGone = true;
  const path = SAMPLE_PATHS[host] ?? "/";
  for (const url of [`https://${host}${path}`, `https://www.${host}${path}`, `http://${host}${path}`]) {
    const r = await get(url);
    if (r.error) {
      tried.push(`${url} ${r.error}`);
      allGone = false;
      continue;
    }
    const where = `${r.status} → ${shortUrl(r.finalUrl)}`;
    if (r.status === 404 || r.status === 410 || r.status >= 500) {
      tried.push(r.finalUrl === url ? `${url} ${r.status}` : `${url} ${where}`);
      if (r.status >= 500) allGone = false;
      continue;
    }
    const finalHost = new URL(r.finalUrl).hostname;
    if ([401, 403, 405, 429].includes(r.status)) {
      const phrase = r.status === 403 ? deadPhrase(r.text) : null;
      if (phrase) return { result: CHECK, detail: `${where} · "${phrase}"` };
      if (!sameSite(finalHost, host)) return { result: CHECK, detail: `${where} · 다른 도메인` };
      if (r.status === 403 && r.bodyFailed) return { result: CHECK, detail: `${where} · 본문 읽기 실패` };
      return { result: EXISTS, detail: where };
    }
    const phrase = deadPhrase(r.text);
    if (phrase) return { result: CHECK, detail: `${where} · "${phrase}"` };
    if (!sameSite(finalHost, host)) return { result: CHECK, detail: `${where} · 다른 도메인` };
    if (r.bodyFailed) return { result: CHECK, detail: `${where} · 본문 읽기 실패` };
    return { result: EXISTS, detail: where };
  }
  // 세 주소가 "모두" 404·410이었을 때만 없음. 5xx·연결 실패·시간 초과가 하나라도 섞이면 확인 필요
  // (앞 주소의 404만 보고 없음으로 정하면, 뒤 주소가 일시적으로 실패한 살아 있는 사이트를 빼게 된다)
  return { result: allGone ? GONE : CHECK, detail: tried.join(" · ") };
}

// 동시에 CONCURRENCY개씩 돌린다
async function runAll(items, worker) {
  const results = new Array(items.length);
  let next = 0;
  let done = 0;
  async function lane() {
    while (next < items.length) {
      const i = next++;
      results[i] = await worker(items[i]);
      done += 1;
      if (done % 50 === 0 || done === items.length) process.stderr.write(`  ${done}/${items.length}\n`);
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, lane));
  return results;
}

// 표 칸 안의 | 를 막는다
const cell = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();

// 지난 보고서에서 사람이 적은 "처리" 칸과 "손으로 적는 부분"을 가져온다 (다시 돌려도 지워지지 않게)
const MANUAL_MARK = "<!-- 이 아래는 사람이 적는다. check-sites.mjs가 다시 써도 그대로 둔다 -->";
function previousNotes() {
  const notes = new Map();
  let manual = "";
  if (!existsSync(REPORT)) return { notes, manual };
  const text = readFileSync(REPORT, "utf8");
  const [auto, rest] = text.split(MANUAL_MARK);
  manual = rest ?? "";
  for (const line of auto.split("\n")) {
    const cols = line.split(/(?<!\\)\|/).map((c) => c.trim());
    const host = cols[3]?.match(/^`([^`]+)`$/)?.[1];
    if (host && cols[5]) notes.set(host, cols[5]);
  }
  return { notes, manual };
}

async function main() {
  // 인터넷이 안 되면 전부 '없음'으로 나오므로 먼저 멈춘다
  for (const host of ["naver.com", "google.com"]) {
    const r = await get(`https://www.${host}/`);
    if (r.error || r.status >= 400) {
      console.error(`인터넷이 안 된다: ${host}에 접속할 수 없다 (${r.error ?? r.status}). 연결을 확인하고 다시 돌린다.`);
      process.exit(1);
    }
  }

  const table = JSON.parse(readFileSync(TABLE, "utf8"));
  const entries = [
    ...table.categories.flatMap((c) => c.sites.map((host) => ({ host, category: c.name }))),
    ...table.noCategorySites.map((host) => ({ host, category: "분류하지 않는 사이트" })),
  ];

  const only = process.argv.slice(2).map(bare);
  if (only.length) {
    const picked = only.map((host) => entries.find((e) => e.host === host) ?? { host, category: "(분류표에 없음)" });
    const results = await runAll(picked, (e) => checkHost(e.host));
    picked.forEach((e, i) => console.log(`${results[i].result}\t${e.category}\t${e.host}\t${results[i].detail}`));
    return;
  }

  console.error(`주소 ${entries.length}개를 확인한다 (동시에 ${CONCURRENCY}개, 요청마다 ${TIMEOUT / 1000}초 제한)`);
  const results = await runAll(entries, (e) => checkHost(e.host));
  const rows = entries.map((e, i) => ({ ...e, ...results[i] }));
  const count = (r) => rows.filter((x) => x.result === r).length;

  const { notes, manual } = previousNotes();
  const listed = rows.filter((x) => x.result !== EXISTS).sort((a, b) => (a.result === b.result ? 0 : a.result === GONE ? -1 : 1));
  const today = new Date().toISOString().slice(0, 10);
  const lines = [
    "# 분류표 주소 확인 결과",
    "",
    `> \`extension/data/categories.json\`의 주소(\`sites\` + \`noCategorySites\`)가 실제로 있는지 \`node .github/scripts/check-sites.mjs\`로 확인한 결과다.`,
    "> 판정: DNS → 접속(https://호스트/ → https://www.호스트/ → http://호스트/) → 본문 문구·최종 도메인 순서. 자세한 기준은 스크립트 맨 위와 `docs/category-definitions.md` 8번.",
    "> '있음'은 개수만 적는다. '확인 필요'는 사람이 `curl -sIL`과 본문을 다시 보고 \"처리\" 칸에 남김·뺌과 이유를 적는다.",
    "",
    `확인한 날짜: ${today}`,
    "",
    "| 결과 | 개수 |",
    "|---|---|",
    `| 있음 | ${count(EXISTS)} |`,
    `| 없음 | ${count(GONE)} |`,
    `| 확인 필요 | ${count(CHECK)} |`,
    `| 합계 | ${rows.length} |`,
    "",
    "| 결과 | 카테고리 | 주소 | 상태코드·최종 주소·걸린 문구 | 처리 |",
    "|---|---|---|---|---|",
    ...listed.map((x) => `| ${x.result} | ${cell(x.category)} | \`${x.host}\` | ${cell(x.detail)} | ${cell(notes.get(x.host) ?? "")} |`),
    "",
    MANUAL_MARK,
  ];
  writeFileSync(REPORT, lines.join("\n") + (manual || "\n"));
  console.log(`있음 ${count(EXISTS)} · 없음 ${count(GONE)} · 확인 필요 ${count(CHECK)} (합계 ${rows.length}) → ${REPORT}`);
}

main();
