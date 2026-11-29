# 사진·글꼴·그림 출처

확장 프로그램(`extension/`)에 넣어 함께 배포하는 글꼴·사진·그림 파일과, 웹스토어에 올리는 이미지(`store/`)의 출처와 라이선스를 적는다. 웹스토어 제출 준비 #84의 S2~S4에 쓴다.

- 재배포가 허락된 파일만 넣는다(직접 만들거나 찍은 것, SIL OFL 글꼴, Unsplash·Pexels 라이선스 사진 등).
- 사람 얼굴·상표·다른 서비스의 캐릭터나 로고가 보이는 것은 넣지 않는다.
- 파일을 추가하거나 바꾸면 이 표에 한 줄을 같이 고친다.

## 확장 프로그램 안 (`extension/`)

| 파일 경로 | 종류 | 출처 | 라이선스 |
| --- | --- | --- | --- |
| `extension/icons/icon16.png` | 확장 프로그램 아이콘 (PNG) | 팀원 A가 AI 도구(Claude Code Pro 요금제, Kiro)로 만듦 (2026-11). 외부 이미지·아이콘 세트 사용 없음 | 팀 제작 |
| `extension/icons/icon48.png` | 확장 프로그램 아이콘 (PNG) | 팀원 A가 AI 도구(Claude Code Pro 요금제, Kiro)로 만듦 (2026-11). 외부 이미지·아이콘 세트 사용 없음 | 팀 제작 |
| `extension/icons/icon128.png` | 확장 프로그램 아이콘 (PNG) | 팀원 A가 AI 도구(Claude Code Pro 요금제, Kiro)로 만듦 (2026-11). 외부 이미지·아이콘 세트 사용 없음 | 팀 제작 |
| `extension/img/cloud-background.jpg` (+ `img/wallpapers/thumb/cloud.jpg`: 같은 사진을 줄인 것) | 기본 배경 사진 (JPG, #51) | 팀원 D가 Claude로 만듦 (2026-11). 외부 사진·작품 사용 없음 | 팀 제작 (확장 프로그램과 함께 배포) |
| `extension/img/wallpapers/dawn.jpg` (+ `thumb/dawn.jpg`: 같은 사진을 줄인 것) | 미리 넣은 배경 사진 (JPG) | 팀원 D가 Claude로 만듦 (2026-11). 외부 사진·작품 사용 없음 | 팀 제작 (확장 프로그램과 함께 배포) |
| `extension/img/wallpapers/lavender.jpg` (+ `thumb/lavender.jpg`: 같은 사진을 줄인 것) | 미리 넣은 배경 사진 (JPG) | 팀원 D가 Claude로 만듦 (2026-11). 외부 사진·작품 사용 없음 | 팀 제작 (확장 프로그램과 함께 배포) |
| `extension/img/wallpapers/mint.jpg` (+ `thumb/mint.jpg`: 같은 사진을 줄인 것) | 미리 넣은 배경 사진 (JPG) | 팀원 D가 Claude로 만듦 (2026-11). 외부 사진·작품 사용 없음 | 팀 제작 (확장 프로그램과 함께 배포) |
| `extension/img/wallpapers/mist.jpg` (+ `thumb/mist.jpg`: 같은 사진을 줄인 것) | 미리 넣은 배경 사진 (JPG) | 팀원 D가 Claude로 만듦 (2026-11). 외부 사진·작품 사용 없음 | 팀 제작 (확장 프로그램과 함께 배포) |
| `extension/img/wallpapers/peach.jpg` (+ `thumb/peach.jpg`: 같은 사진을 줄인 것) | 미리 넣은 배경 사진 (JPG) | 팀원 D가 Claude로 만듦 (2026-11). 외부 사진·작품 사용 없음 | 팀 제작 (확장 프로그램과 함께 배포) |
| `extension/img/avatars/` lavender · mint · peach · pink · sky · slate `.svg` (6개) | 계정 동그라미 대체 이미지 (SVG) | 팀원 D가 직접 그림 (SVG 코드, 파일 안 주석 참고) | 팀 제작 |
| `extension/js/ui.js` 안 화면 아이콘 SVG 경로 13개 (bookmark, check, chevron, clock, close, folder, grid, history, lock, plus, search, sparkles, user) | 화면 아이콘 (코드 안 SVG) | AI 도구(Claude Code, Kiro)로 만든 SVG 경로. 외부 아이콘 세트 파일을 가져오지 않음 | 팀 제작 |
| `extension/fonts/Pretendard-Regular.subset.woff2` | 글꼴 Pretendard 보통 (WOFF2, 공식 줄인 판, F18-11) | Pretendard 1.3.9 (orioncactus), 공식 줄인 판을 고치지 않고 넣음 | SIL OFL 1.1 |
| `extension/fonts/Pretendard-Bold.subset.woff2` | 글꼴 Pretendard 굵게 (WOFF2, 공식 줄인 판, F18-11) | Pretendard 1.3.9 (orioncactus), 공식 줄인 판을 고치지 않고 넣음 | SIL OFL 1.1 |
| `extension/fonts/OFL-Pretendard.txt` | Pretendard 라이선스 원문 | Pretendard 1.3.9 (orioncactus) | SIL OFL 1.1 |

나눔명조는 넣지 않는다. 명조는 PC에 깔린 글꼴을 쓴다(명세 v23 F18-11).

## 웹스토어 자료 (`store/`)

확장 프로그램에는 넣지 않고 웹스토어 등록 화면에만 올린다.

| 파일 경로 | 종류 | 출처 | 라이선스 |
| --- | --- | --- | --- |
| `store/promo-small-440x280.png` | 작은 프로모션 타일 (PNG, 440×280) | 팀원 A가 AI 도구(Claude Code Pro 요금제, Kiro)로 만듦 (2026-11). 외부 이미지·아이콘 세트 사용 없음 | 팀 제작 |
| `store/screenshot-1-newtab.png` | 스크린샷 (PNG, 1280×800) · 웹스토어 | 샘플 북마크 프로필로 찍음 (tests/sample-100.html) | 팀 제작 |
| `store/screenshot-2-organize-detail.png` | 스크린샷 (PNG, 1280×800) · 발표 자료용 | 샘플 북마크 프로필로 찍음 (tests/sample-100.html) | 팀 제작 |
| `store/screenshot-3-organize-result.png` | 스크린샷 (PNG, 1280×800) · 웹스토어 | 샘플 북마크 프로필로 찍음 (tests/sample-100.html) | 팀 제작 |
| `store/screenshot-4-forgotten.png` | 스크린샷 (PNG, 1280×800) · 웹스토어 | 샘플 북마크 프로필로 찍음 (tests/sample-100.html) | 팀 제작 |
| `store/screenshot-5-folder-reorder.png` | 스크린샷 (PNG, 1280×800) · 발표 자료용 | 샘플 북마크 프로필로 찍음 (tests/sample-100.html) | 팀 제작 |
| `store/screenshot-6-profile.png` | 스크린샷 (PNG, 1280×800) · 웹스토어 | 샘플 북마크 프로필로 찍음 (tests/sample-100.html) | 팀 제작 |
| `store/screenshot-7-drag-to-folder.png` | 스크린샷 (PNG, 1280×800) · 웹스토어 | 샘플 북마크 프로필로 찍음 (tests/sample-100.html) | 팀 제작 |
| `store/screenshot-8-search-panel.png` | 스크린샷 (PNG, 1280×800) · 1.3.0 후보 | 샘플 북마크 프로필로 찍음 (tests/sample-100.html) | 팀 제작 |
| `store/screenshot-9-folder-menu.png` | 스크린샷 (PNG, 1280×800) · 1.3.0 후보 | 샘플 북마크 프로필로 찍음 (tests/sample-100.html) | 팀 제작 |
| `store/store-1-home.png` | 웹스토어 제출 이미지 (PNG, 1280×800) | screenshot-1~7 원본을 잘라 묶고 제목·설명 문구를 더함. 문구 글꼴 Noto Sans CJK KR | 팀 제작 (Noto Sans CJK: SIL OFL 1.1) |
| `store/store-2-organize.png` | 웹스토어 제출 이미지 (PNG, 1280×800) | screenshot-1~7 원본을 잘라 묶고 제목·설명 문구를 더함. 문구 글꼴 Noto Sans CJK KR | 팀 제작 (Noto Sans CJK: SIL OFL 1.1) |
| `store/store-3-forgotten.png` | 웹스토어 제출 이미지 (PNG, 1280×800) | screenshot-1~7 원본을 잘라 묶고 제목·설명 문구를 더함. 문구 글꼴 Noto Sans CJK KR | 팀 제작 (Noto Sans CJK: SIL OFL 1.1) |
| `store/store-4-drag.png` | 웹스토어 제출 이미지 (PNG, 1280×800) | screenshot-1~7 원본을 잘라 묶고 제목·설명 문구를 더함. 문구 글꼴 Noto Sans CJK KR | 팀 제작 (Noto Sans CJK: SIL OFL 1.1) |
| `store/store-5-customize-privacy.png` | 웹스토어 제출 이미지 (PNG, 1280×800) | screenshot-1~7 원본을 잘라 묶고 제목·설명 문구를 더함. 문구 글꼴 Noto Sans CJK KR | 팀 제작 (Noto Sans CJK: SIL OFL 1.1) |
| `store/store-marquee-1400x560.png` | 웹스토어 제출 이미지 (PNG, 1400×560) | screenshot-1~7 원본을 잘라 묶고 제목·설명 문구를 더함. 문구 글꼴 Noto Sans CJK KR | 팀 제작 (Noto Sans CJK: SIL OFL 1.1) |
