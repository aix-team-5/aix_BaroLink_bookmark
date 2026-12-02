// 담당: 팀원 D · 이슈 #16 · 명세: N44, N45, N46, N54 (F02, F04, F12, F18)
// 모든 화면 파일이 함께 쓰는 공통 화면 조각. 화면 파일(render.js, view/*, search.js)은 이 파일을 불러 쓸 수 있다.
// 이 파일은 화면 파일을 부르지 않는다. 색과 크기는 newtab.css의 공통 값(CSS 변수)을 쓴다.

// bookmarks.js(이슈 #2)에서 파비콘 정보를 얻는다. hasFavicon(url)은 async로 "쓸 파비콘 주소 또는 null"을 돌려준다 (명세 v15).
import { hasFavicon } from "./bookmarks.js";

const SVG_NS = "http://www.w3.org/2000/svg";

// 아이콘 14종 — 선으로 그린 공통 아이콘의 path 데이터
// bookmark, check, chevron, clock, close, folder, grid, history, lock, plus, search, sparkles, user
// 각 값은 <path d="..."> 한 개 이상을 그린다
const ICON_PATHS = {
  bookmark: ["M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.5L6 21V4.5Z"],
  check: ["m5 12.5 4.5 4.5L19 7.5"],
  chevron: ["m9 18 6-6-6-6"],
  clock: ["M12 7v5l3.5 2", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z"],
  close: ["m7 7 10 10", "M17 7 7 17"],
  folder: ["M3.5 7A2 2 0 0 1 5.5 5h4l2 2h7A2 2 0 0 1 20.5 9v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7Z"],
  grid: [
    "M4 5.5A1.5 1.5 0 0 1 5.5 4h3A1.5 1.5 0 0 1 10 5.5v3A1.5 1.5 0 0 1 8.5 10h-3A1.5 1.5 0 0 1 4 8.5v-3Z",
    "M14 5.5A1.5 1.5 0 0 1 15.5 4h3A1.5 1.5 0 0 1 20 5.5v3A1.5 1.5 0 0 1 18.5 10h-3A1.5 1.5 0 0 1 14 8.5v-3Z",
    "M4 15.5A1.5 1.5 0 0 1 5.5 14h3A1.5 1.5 0 0 1 10 15.5v3A1.5 1.5 0 0 1 8.5 20h-3A1.5 1.5 0 0 1 4 18.5v-3Z",
    "M14 15.5A1.5 1.5 0 0 1 15.5 14h3A1.5 1.5 0 0 1 20 15.5v3A1.5 1.5 0 0 1 18.5 20h-3A1.5 1.5 0 0 1 14 18.5v-3Z",
  ],
  history: ["M4 6v5h5", "M5.8 17.5A8.5 8.5 0 1 0 4 11", "M12 7.5V12l3 2"],
  lock: ["M5 12a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6Z", "M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10"],
  pencil: ["M4 20h4L18.5 9.5a2.12 2.12 0 0 0-4-4L4 16v4Z", "m13.5 6.5 4 4"],
  plus: ["M12 5v14", "M5 12h14"],
  search: ["M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z", "m16 16 4 4"],
  sparkles: [
    "m12 3 1.1 3 2.9 1.5-2.9 1.4L12 12l-1.1-3.1L8 7.5 10.9 6 12 3Z",
    "m5.5 13 .8 2.2 2.2.8-2.2.8L5.5 19l-.8-2.2-2.2-.8 2.2-.8.8-2.2Z",
    "m18.5 12 .7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z",
  ],
  user: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z", "M4.5 20a7.5 7.5 0 0 1 15 0"],
};

// 타일 색은 newtab.css의 공통 값 --tile-1 ~ --tile-10을 쓴다 (색 코드를 이 파일에 직접 두지 않는다. AGENTS.md 3번)
const TILE_COLOR_COUNT = 10;

// 문자열을 받아 늘 같은 타일 색 변수를 돌려준다 (같은 북마크는 늘 같은 색)
function pickTileColorVar(seed) {
  const text = String(seed || "");
  let sum = 0;
  for (let i = 0; i < text.length; i += 1) {
    sum = (sum + text.charCodeAt(i)) % TILE_COLOR_COUNT;
  }
  return `var(--tile-${sum + 1})`;
}

// 제목의 첫 "글자"(공백 제외). 이모지도 한 글자로 센다. 없으면 물음표
// text[0]은 이모지를 반쪽만 잘라 깨진 글자(�)가 되므로 쓰지 않는다.
function firstLetter(title) {
  const text = String(title || "").trim();
  if (!text) return "?";
  // Intl.Segmenter가 있으면 자모·국기·가족 이모지까지 한 글자로 센다
  if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    const first = segmenter.segment(text)[Symbol.iterator]().next().value;
    if (first) return first.segment.toUpperCase();
  }
  // 폴백: 코드 포인트 단위로 쪼개면 기본 이모지는 통째로 나온다
  return [...text][0].toUpperCase();
}

// 파비콘 확인 결과를 새 탭이 열려 있는 동안 캐시한다 (주소 → hasFavicon 결과 Promise)
// renderAll이 아이콘을 여러 번 다시 그려도 같은 주소는 _favicon 요청을 한 번만 보낸다
const faviconCache = new Map();

function cachedHasFavicon(url) {
  if (faviconCache.has(url)) return faviconCache.get(url);
  const promise = Promise.resolve(hasFavicon(url))
    .catch(() => null)
    .then((iconUrl) => {
      faviconKnown.set(url, iconUrl);
      return iconUrl;
    });
  faviconCache.set(url, promise);
  return promise;
}

// 이미 확인이 끝난 주소 → 파비콘 주소(없으면 null). 다시 그릴 때 기다리지 않고 바로 파비콘을 넣는 데 쓴다
const faviconKnown = new Map();

// 파비콘을 쓸 최소 비율. 그림의 원래 크기가 보여 줄 크기의 이 비율보다 작으면(예: 16px짜리를 34px로 키워야 하면)
// 흐리게 깨져 보이므로 그림을 쓰지 않고 첫 글자 타일을 그대로 둔다 (명세 N44)
const MIN_ICON_SCALE = 0.5;

// 크롬 _favicon은 저장된 그림이 요청한 크기보다 작으면 키워서 준다. 그래서 받은 그림의 naturalWidth는 늘 요청한 크기(64)다.
// 정수배로 키울 때는 픽셀을 그대로 복제하므로(16px → 4×4 덩어리, 32px → 2×2 덩어리), 덩어리 크기로 원래 크기를 짐작한다.
// pixels: getImageData의 RGBA 바이트, width·height: 그림 크기. 덩어리가 없으면 width를 그대로 돌려준다
export function iconSourceSize(pixels, width, height = width) {
  if (!(width > 0) || !(height > 0) || !pixels || pixels.length < width * height * 4) return 0;
  for (const factor of [8, 4, 2]) {
    if (width % factor === 0 && height % factor === 0 && isBlocky(pixels, width, height, factor)) return width / factor;
  }
  return width;
}

// 모든 칸이 factor×factor 덩어리의 왼쪽 위 칸과 같은 색인지
function isBlocky(pixels, width, height, factor) {
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4;
      const head = ((y - (y % factor)) * width + (x - (x % factor))) * 4;
      if (at === head) continue;
      for (let c = 0; c < 4; c++) {
        if (pixels[at + c] !== pixels[head + c]) return false;
      }
    }
  }
  return true;
}

// 원래 크기가 sourceSize인 그림을 displaySize(px)로 보여 줘도 되는지. 원래 크기가 보여 줄 크기의 절반보다 작으면 false
export function isIconSharp(sourceSize, displaySize) {
  if (!(sourceSize > 0) || !(displaySize > 0)) return false;
  return sourceSize >= displaySize * MIN_ICON_SCALE;
}

// 파비콘 주소 → 짐작한 원래 크기. 다시 그릴 때마다 그림의 픽셀을 읽지 않게 새 탭이 열려 있는 동안 기억한다
const iconSizeCache = new Map();

// 다 받은 <img>의 원래 크기를 짐작한다. _favicon은 확장 프로그램 안의 주소라 캔버스로 픽셀을 읽을 수 있다(밖으로 보내지 않음)
function measureIcon(iconUrl, img) {
  if (iconSizeCache.has(iconUrl)) return iconSizeCache.get(iconUrl);
  const width = img.naturalWidth;
  const height = img.naturalHeight;
  let size = width;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    context.drawImage(img, 0, 0);
    size = iconSourceSize(context.getImageData(0, 0, width, height).data, width, height);
  } catch {
    // 픽셀을 읽지 못하면 받은 그림의 크기로만 판단한다
  }
  iconSizeCache.set(iconUrl, size);
  return size;
}

// N46: 선으로 그린 공통 아이콘을 만든다. 없는 이름이면 빈 <svg>
export function icon(name, size = 20) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.8");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("icon");

  const paths = ICON_PATHS[name];
  if (!paths) return svg; // 없는 이름이면 그릴 path가 없는 빈 요소

  for (const d of paths) {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    svg.appendChild(path);
  }
  return svg;
}

// N44: 색 타일 위에 파비콘을 올린 앱 아이콘을 만든다. 파비콘이 없거나 보여 줄 크기에 비해 너무 작으면 제목의 첫 글자를 넣는다
// 요소를 바로 돌려줘야 하므로(동기), 먼저 첫 글자 타일을 만들고 파비콘은 async로 확인해, 다 받은 뒤 충분히 크면 교체한다.
// 모양은 newtab.css의 .app-icon 클래스를 쓰고, 크기처럼 입력으로 바뀌는 값만 인라인으로 둔다.
export function appIcon(bookmark = {}, size = 56) {
  const { title = "", url = "" } = bookmark;

  const tile = document.createElement("span");
  tile.className = "app-icon";
  tile.style.width = `${size}px`;
  tile.style.height = `${size}px`;
  tile.style.fontSize = `${Math.round(size * 0.4)}px`;
  const tileColor = pickTileColorVar(title || url);
  tile.style.backgroundColor = tileColor;

  // 먼저 첫 글자로 채운다 (파비콘이 없거나 아직 확인 전인 기본 모양)
  tile.textContent = firstLetter(title);

  // http(s) 주소만 파비콘을 확인한다. 그림을 다 받은 뒤(load) 원래 크기가 충분하면 첫 글자를 지우고 파비콘으로 바꾼다
  // 그림을 받지 못했거나(error) 너무 작으면 첫 글자 타일을 그대로 둔다
  if (typeof url === "string" && /^https?:/i.test(url)) {
    const inner = Math.round(size * 0.6); // 파비콘을 보여 줄 크기 (newtab.css .app-icon__img의 60%)
    // 이 새 탭에서 이미 확인해 선명하다고 안 파비콘이면 기다리지 않고 바로 넣는다.
    // 다시 그릴 때마다 첫 글자 타일이 잠깐 보였다가 파비콘으로 바뀌면 화면 전체가 깜빡인다
    const knownUrl = faviconKnown.get(url);
    if (knownUrl && iconSizeCache.has(knownUrl) && isIconSharp(iconSizeCache.get(knownUrl), inner)) {
      showFavicon(tile, faviconImg(knownUrl, inner));
      return tile;
    }
    cachedHasFavicon(url).then((iconUrl) => {
      if (!iconUrl) return; // 파비콘이 없으면 첫 글자 그대로 둔다
      if (iconSizeCache.has(iconUrl) && !isIconSharp(iconSizeCache.get(iconUrl), inner)) return; // 이미 작다고 안 그림은 다시 받지 않는다
      const img = faviconImg(iconUrl, inner);
      img.addEventListener("load", () => {
        if (!isIconSharp(measureIcon(iconUrl, img), inner)) return; // 작은 그림을 키우면 깨져 보이므로 첫 글자 타일 그대로
        showFavicon(tile, img);
      }, { once: true });
    });
  }

  return tile;
}

// 앱 아이콘에 넣을 파비콘 <img>
function faviconImg(iconUrl, inner) {
  const img = document.createElement("img");
  img.alt = "";
  img.setAttribute("aria-hidden", "true");
  img.className = "app-icon__img";
  img.width = inner;
  img.height = inner;
  img.src = iconUrl;
  return img;
}

// 첫 글자 타일을 파비콘 타일로 바꾼다. 색 타일이 뒤에 비치지 않게 인라인 배경색을 지우고 중립 배경 클래스를 붙인다
function showFavicon(tile, img) {
  tile.style.backgroundColor = "";
  tile.classList.add("app-icon--favicon");
  tile.textContent = "";
  tile.appendChild(img);
}

// N45: 짧은 안내 문구를 #toast 칸에 띄우고 시간이 지나면 지운다. 한 번에 하나만 표시한다
// options: { actionLabel, onAction, duration, container }. actionLabel이 있으면 버튼을 함께 보여 주고 누르면 onAction을 부른다
// container(요소)를 주면 #toast 대신 그 요소 안에 안내를 띄운다. showModal()로 연 팝업은 #toast를 배경 뒤에 가리므로, 팝업 안에서 쓸 때 넘긴다
// container가 요소가 아니면(없거나 null) #toast에 띄운다. 어느 쪽이든 한 번에 하나만 보인다
let toastTimer = null;
let inlineToast = null; // container 안에 만든 안내 요소 (한 번에 하나)

export function showToast(message, { actionLabel, onAction, duration = 2200, container } = {}) {
  // 이전 안내(#toast와 container 안의 것 모두)를 지우고(한 번에 하나만) 타이머도 끈다
  hideToast();

  let toast;
  if (container instanceof Element) {
    toast = document.createElement("div");
    toast.className = "toast--inline";
    toast.setAttribute("role", "status");
    container.appendChild(toast);
    inlineToast = toast;
  } else {
    toast = document.getElementById("toast");
    if (!toast) return; // #toast 칸이 없으면 조용히 지나간다
  }
  toast.replaceChildren();

  // 체크 뱃지 + 문구. 모양은 newtab.css의 .toast__badge를 쓴다
  const badge = document.createElement("span");
  badge.className = "toast__badge";
  badge.appendChild(icon("check", 14));
  toast.appendChild(badge);

  const text = document.createElement("span");
  text.className = "toast__text";
  text.textContent = String(message ?? "");
  toast.appendChild(text);

  // actionLabel이 있으면 버튼([되돌리기] 등)을 함께 보여 준다
  if (actionLabel) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "toast__action";
    button.textContent = actionLabel;
    button.addEventListener("click", () => {
      // onAction에서 오류가 나도 토스트는 반드시 닫는다
      try {
        if (typeof onAction === "function") onAction();
      } finally {
        hideToast();
      }
    });
    toast.appendChild(button);
  }

  toast.classList.add("is-visible");

  if (duration > 0) {
    toastTimer = setTimeout(hideToast, duration);
  }
}

function hideToast() {
  const toast = document.getElementById("toast");
  if (toast) toast.classList.remove("is-visible");
  // container 안에 만든 안내는 요소째 지운다
  if (inlineToast !== null) {
    inlineToast.remove();
    inlineToast = null;
  }
  if (toastTimer !== null) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
}

// 꾸미기 목록은 명세 v22 F18 그대로다. newtab.css의 :root[data-accent·data-font·data-wallpaper] 값과 같아야 한다
const ACCENTS = ["violet", "navy", "blue", "sky", "teal", "green", "amber", "orange", "rose", "ink"];
const WALLPAPERS = [
  "cloud", "dawn", "mint", "lavender", "peach", "mist",
  "solid-cream", "solid-gray", "solid-lavender", "solid-mint", "solid-peach", "solid-sky",
  "photo",
];
const FONTS = ["system", "gothic", "serif"];
const DEFAULT_ACCENT = "violet";
const DEFAULT_WALLPAPER = "cloud";
const DEFAULT_FONT = "system";

// CSS url("...")에 그대로 넣을 수 있는 이미지 dataURL만 쓴다 (따옴표·괄호가 섞인 값은 막는다)
const IMAGE_DATA_URL = /^data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/=]+$/i;

// 목록에 있는 문자열이면 그대로, 아니면 기본값 (F18-14)
function pick(value, allowed, fallback) {
  return typeof value === "string" && allowed.includes(value) ? value : fallback;
}

// N54(v22, P3): <html>에 data-accent·data-font를 붙이고 배경을 정한다. 목록에 없는 값은 기본값(violet·cloud·system)
// 같은 값으로 여러 번 불려도 결과가 같다. 화면을 다시 그리지 않고 <html>의 속성과 CSS 변수만 바꾼다
// appearance: { accent, wallpaper, font, avatarPreset } · photos: { profilePhoto, wallpaperPhoto } (둘 다 없거나 깨져도 기본값으로 그린다)
// 배경이 "photo"인데 올린 사진이 없거나 형태가 맞지 않으면 cloud로 돌아간다
export function applyAppearance(appearance, photos) {
  const root = document.documentElement;
  const source = appearance !== null && typeof appearance === "object" ? appearance : {};

  const accent = pick(source.accent, ACCENTS, DEFAULT_ACCENT);
  const font = pick(source.font, FONTS, DEFAULT_FONT);
  let wallpaper = pick(source.wallpaper, WALLPAPERS, DEFAULT_WALLPAPER);

  const photo = photos?.wallpaperPhoto;
  const hasPhoto = typeof photo === "string" && IMAGE_DATA_URL.test(photo);
  if (wallpaper === "photo" && !hasPhoto) wallpaper = DEFAULT_WALLPAPER;

  root.dataset.accent = accent;
  root.dataset.font = font;
  root.dataset.wallpaper = wallpaper;
  if (wallpaper === "photo") {
    root.style.setProperty("--wallpaper-photo", `url("${photo}")`);
  } else {
    root.style.removeProperty("--wallpaper-photo");
  }

  // 꾸밈을 적용했으니 화면을 보여 준다 (F18-13. 적용 전에는 newtab.css가 숨긴다)
  root.dataset.appearanceReady = "true";
}
