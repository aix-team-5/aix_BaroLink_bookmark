# 카테고리 정의 문서

> 분류 규칙(`classify.js` 이슈 #7, `categories.json` 이슈 #10, 기능 F05)의 카테고리 정의·경계 규칙과 분류표 내용(10번, 2026-10-07 추가)
> 근거: 서비스 계획(`service-plan.md`) 2-6, 2-7, 기능명세·API명세(`spec.xlsx`) v14의 F05-01 ~ F05-08, N17 `classify`
> 짝이 되는 파일: `extension/data/categories.json`(분류표, 10번을 옮겨 만든다. 한쪽을 고치면 다른 쪽도 함께 고친다), `tests/`의 정답지
> 이 문서의 위치: `docs/category-definitions.md`
> 표기: **제안**은 계획 문서에 없어서 이 문서에서 임시로 정한 내용이다. 9번 표에 모아 두었다. **10월 7일에 9번 표의 제안대로 진행하기로 정했다**(18번, 19번은 9번 표의 결정 열 참고).
> **분류표 v3 (2026-12-02)**: 카테고리를 대학생 생활의 큰 틀 19개로 넓혔다. "영상"과 "온라인 강의"는 "동영상" 하나로 합쳤고, 포털 최상위 주소는 "검색·포털"이 되었다. 바뀐 결정은 9번 표의 "12/2 결정" 열에 있다. 분류표의 주소는 `node .github/scripts/check-sites.mjs`로 실제로 있는지 확인했다(`docs/category-site-check.md`).

이 문서는 "이 북마크는 왜 이 카테고리인가"를 사람이 판단할 때 쓰는 기준이다. 분류표에 사이트를 추가하거나 정답지를 만들 때 이 문서를 먼저 따른다.

---

## 1. 공통 원칙

0. **분류표는 1차 정리의 큰 틀이다.** (12/2 결정) 카테고리는 대학생 생활의 큰 영역(학교, 동영상, 개발, 취업, 생활, 금융 …) 단위로 둔다. 한 사람의 북마크에서 한 카테고리에 3개 이상 모일 만큼 넓게 잡는다. 세밀한 구분(예: 강의 영상과 오락 영상, 은행과 증권)은 사용자가 2단계(자세히 보기, 끌어서 옮기기)에서 한다. 근거는 폴더 계획(`plan.js`)의 규칙이다. 같은 카테고리가 **3개 이상**일 때만 폴더를 제안하고, 폴더 수는 정리 대상 수에 따라 **3~6개**로 제한한다(10~29개 → 3, 30~59개 → 4, 60~99개 → 5, 100개 이상 → 6). 카테고리를 잘게 나누면 3개를 넘는 카테고리가 줄어 폴더가 만들어지지 않고, 북마크가 "나머지"에 남는다.
1. **사이트의 종류로만 정한다.** 페이지 내용(무슨 영상인지, 무슨 글인지)은 보지 않는다. 그래서 사이트 하나는 항상 한 카테고리로만 간다.
2. **주소와 제목만 본다.** 페이지에 접속하지 않는다.
3. **북마크 하나는 카테고리 하나.** 두 카테고리에 걸치는 사이트는 이 문서의 경계 규칙으로 하나를 고른다.
4. **애매하면 분류표에 넣지 않는다.** (제안) 잘못된 폴더에 들어간 북마크는 숨고, 분류 안 된 북마크는 새 탭에 그대로 보인다. 계획서 2-8의 "애매한 북마크는 폴더에 숨기지 않는다"와 같은 방향이다. 적용률보다 정확도를 먼저 챙긴다.
5. **분류 안 됨은 실패가 아니다.** 19개 카테고리에 맞지 않는 북마크(로그인·계정 페이지, 구글 사이트, 자기 도메인 사이트, `localhost` 등)는 분류 안 됨이 정답이다. (6번)

---

## 2. 분류 순서와 주소 비교 방법

위에서부터 확인해 **처음 맞는 곳에서 멈춘다.** (F05-01)

| 순서 | 기준 | 근거로 남는 값 (`step`) | 확인 필요 표시 |
|---|---|---|---|
| ① | 사이트 분류표 | `site` | 없음 |
| ② | 주소 끝 규칙 | `suffix` | 없음 |
| ③ | 제목 키워드 | `keyword` | 붙음 (F06-05) |
| ④ | 해당 없음 | 분류 안 됨 (`category: null`) | — |

**분류하지 않는 사이트 (v11 추가).** ①에서 주소가 10-6의 "분류하지 않는 사이트"에 맞으면, ②와 ③을 보지 않고 바로 분류 안 됨으로 정한다. 분류표 항목과 함께 비교하고, 여러 항목이 맞으면 더 긴 주소를 따르는 것도 같다. v3부터는 이 목록을 "검색·포털(`naver.com`, `google.com`)의 하위 주소지만 용도가 제각각이라 검색·포털로 보내면 안 되는 것"(구글 사이트, 로그인·계정 페이지)에 쓴다. v11~v2에서 이 목록에 있던 뉴스·위키·검색 결과는 v3에서 뉴스·지식과 검색·포털 카테고리로 옮겼다. 분류표 항목이라 지금도 제목 키워드를 보지 않는다.

**주소 비교 방법**

- 주소에서 **호스트**(예: `blog.naver.com`)만 떼어 비교한다. 경로(`/watch?v=…`)는 보지 않는다. (제안: 분류표 항목은 호스트만 적는다)
- 앞의 `www.`는 떼고 비교한다.
- 분류표 항목과 같거나, 그 **하위 주소**면 맞은 것으로 본다. `m.blog.naver.com`은 `blog.naver.com` 항목에, `abc.tistory.com`은 `tistory.com` 항목에 맞는다.
- 여러 항목이 맞으면 **더 긴(구체적인) 주소**를 따른다. `colab.research.google.com`과 `google.com`이 둘 다 있으면 앞의 것을 따른다.
- 주소를 해석할 수 없으면 분류 안 됨이다. (N17)

**이 방법에서 나오는 규칙**

- **포털의 최상위 주소는 검색·포털이다.** (12/2 결정) v2까지는 "`naver.com`을 넣으면 지도·메일·웹툰·뉴스까지 전부 그 카테고리로 간다"는 이유로 포털 최상위 주소를 분류표에 넣지 않았다. v3에서는 네이버·다음·구글의 서비스별 주소(`blog.naver.com`, `map.naver.com`, `comic.naver.com`, `news.naver.com`, `docs.google.com`, `mail.google.com` …)가 각 카테고리에 들어 있어 **더 긴 주소가 이긴다.** 그래서 `naver.com`을 검색·포털에 넣어도 서비스별 주소는 끌려가지 않고, 분류표에 없는 나머지(네이버 첫 화면, 검색 결과 `search.naver.com`, 구글 검색 `google.com/search`)만 검색·포털이 된다. 용도가 제각각인 하위 주소(`sites.google.com`, 로그인·계정 페이지)는 `noCategorySites`에 넣어 검색·포털로 끌려가지 않게 한다(10-6).
- **알려진 한계: 주소가 같고 경로만 다른 서비스는 나눌 수 없다.** 구글 지도(`google.com/maps`)와 구글 검색(`google.com/search`)은 호스트가 같아 둘 다 검색·포털이 된다. 옛 주소 `maps.google.com`만 생활이다. NOL 티켓(`nol.yanolja.com/ticket`)도 `yanolja.com`(여행)에 맞아 여행이 된다.
- **`.ac.kr` 주소는 분류표에 넣지 않는다.** 분류표가 주소 끝 규칙보다 먼저라서, 넣으면 "`.ac.kr`이면 내용과 관계없이 학교"가 깨진다.
- **분류표에 있는 사이트는 제목 키워드를 보지 않는다.** 유튜브 영상 제목에 "강의"가 있어도 ①에서 동영상으로 끝나고, 나무위키 문서 제목에 "학과"가 있어도 ①에서 뉴스·지식으로 끝난다.

---

## 3. 카테고리별 정의

순서는 10-1의 순서(분류표 순서)다. 3-9부터는 v3에서 새로 만든 카테고리다.

### 3-1. 학교

| 항목 | 내용 |
|---|---|
| 정의 | 대학·학교가 운영하는 사이트, 그리고 대학 생활에만 쓰는 서비스 |
| 대표 사이트 | `.ac.kr` 전체(학교 홈페이지, 포털, LMS·e-class, 수강신청, 도서관, 학과 홈페이지), 에브리타임, 한국장학재단, 구글 클래스룸, 대학알리미 |
| 들어가는 것 | 주소가 `.ac.kr`로 끝나는 모든 페이지. 교수 개인 페이지, 연구실, 학교 도서관, 학교가 운영하는 온라인 강의실(LMS)도 포함 |
| 안 들어가는 것 | K-MOOC·KOCW(→ 동영상), 대학생 대상 채용·대외활동 사이트(→ 취업), 대학 이름이 들어간 네이버 카페(→ 커뮤니티), 입시 커뮤니티 오르비(→ 커뮤니티) |

경계 규칙

- 주소가 `.ac.kr`이면 **내용과 관계없이** 학교다. LMS의 강의 영상 페이지도, 학교 서버에 올린 개인 블로그도 학교다.
- 에브리타임은 형태가 게시판이지만 대학 생활 전용이라 학교로 둔다(계획서 2-7). 정의의 "대학 생활에만 쓰는 서비스"는 이를 담으려고 넓힌 문구다. (제안)
- 한국장학재단은 `.go.kr`이지만 학교로 둔다. 제목 키워드에 "장학 → 학교"가 있는 것과 맞춘 것이다. (제안)
- 구글 클래스룸(`classroom.google.com`)은 수업 전용이라 학교다. `google.com`(검색·포털)보다 긴 주소라 이쪽이 이긴다. (12/2 결정)
- 학교 LMS가 `.ac.kr`이 아닌 주소에 있으면(외부 업체 주소) ②에 맞지 않는다. 제목에 "학사", "수강신청", "강의계획서" 등이 있으면 ③에서 학교가 되고, 없으면 분류 안 됨이다. (알려진 한계)

### 3-2. 동영상

| 항목 | 내용 |
|---|---|
| 정의 | 동영상을 보는 사이트. 강의를 보는 사이트도 여기다 (v3에서 "영상"과 "온라인 강의"를 합침) |
| 대표 사이트 | YouTube(`youtube.com`, `youtu.be`), 치지직, SOOP, 트위치, 넷플릭스, 티빙, 웨이브, 왓챠, 쿠팡플레이, 디즈니+, 인프런, 유데미, 클래스101, 패스트캠퍼스, 코세라, K-MOOC, KOCW, 해커스·시원스쿨 같은 어학·자격증 인강 |
| 들어가는 것 | 영상 공유 사이트, 인터넷 방송, OTT, 강의를 판매하거나 제공하는 플랫폼(무료 공개 강의 포함) |
| 안 들어가는 것 | 학교 LMS의 강의 영상(→ 학교), 강의 메뉴가 딸린 코딩 테스트 사이트(→ 개발), 음악 스트리밍(→ 취미·여가), 자격증 시험 접수(→ 취업) |

경계 규칙

- **유튜브 강의도, 인프런 강의도 동영상이다.** (12/2 결정) v2까지는 "YouTube면 영상, 강의 플랫폼이면 온라인 강의"로 나눴지만, 대학생에게는 둘 다 "영상을 보는 곳"이고 따로 두면 각각 3개를 넘기 어렵다(원칙 0). 강의와 오락 영상을 나누고 싶으면 사용자가 2단계에서 나눈다.
- **학교 LMS는 학교다.** 주소가 `.ac.kr`이면 강의 영상이어도 학교다(3-1).
- **강의 주제는 보지 않는다.** 인프런의 코딩 강의도, 클래스101의 드로잉 강의도 동영상이다. 개발로 보내지 않는다.
- K-MOOC·KOCW는 대학 강의를 모았지만 주소가 `.ac.kr`이 아니고 강의 제공이 목적이므로 동영상이다.
- **시험 강의는 동영상, 시험 접수는 취업이다.** 해커스·시원스쿨·에듀윌(강의)은 동영상, Q-Net·YBM 토익 접수는 취업(3-6).
- 쿠팡플레이(`coupangplay.com`)는 동영상, 쿠팡(`coupang.com`)은 쇼핑이다. 회사가 같아도 주소가 다르면 따로 본다.
- TED처럼 강연을 모아 둔 사이트도 동영상이다. 틱톡도 동영상이다(제안 #12).
- 구름(`goorm.io`)은 개발이지만, 구름 에듀(`edu.goorm.io`)는 강의 플랫폼이라 동영상이다. 더 긴 주소가 이긴다.

### 3-3. 블로그·글

| 항목 | 내용 |
|---|---|
| 정의 | 개인이 자기 공간에 글을 올리는 사이트 |
| 대표 사이트 | 네이버 블로그, 티스토리, velog, 브런치, Medium, GitHub Pages(`github.io`), 포스타입, 서브스택 |
| 들어가는 것 | 글쓴이 한 명(또는 한 팀)의 공간에 글이 쌓이는 블로그 서비스 |
| 안 들어가는 것 | 여러 사람이 같은 게시판에 올리는 곳(→ 커뮤니티), 뉴스·위키·사전(→ 뉴스·지식), 공식 개발 문서(→ 개발), 웹소설·웹툰 연재 사이트(→ 취미·여가) |

경계 규칙

- **주제와 관계없이 블로그면 여기다.** velog의 알고리즘 풀이 글도, 티스토리의 취업 후기도 블로그·글이다.
- **블로그와 게시판의 구분:** 글이 "한 사람의 공간"에 쌓이면 블로그·글, "모두의 게시판"에 쌓이면 커뮤니티다. 네이버 블로그(`blog.naver.com`)는 블로그·글, 네이버 카페(`cafe.naver.com`)는 커뮤니티다.
- `github.io`는 프로젝트 문서로도 쓰이지만, 대학생이 북마크하는 것은 대부분 기술 블로그라서 블로그·글로 둔다. (제안)
- 네이버 포스트(`post.naver.com`)는 서비스가 끝나 분류표에서 뺐다(2026-12-02 주소 확인). 옛 북마크는 `naver.com`에 맞아 검색·포털이 된다.
- 자기 도메인을 쓰는 블로그(예: `myname.dev`)는 주소로 알 수 없어 분류 안 됨이다. (알려진 한계)

### 3-4. 문서·협업

| 항목 | 내용 |
|---|---|
| 정의 | 문서·자료를 만들고, 저장하고, 함께 작업하는 도구 |
| 대표 사이트 | 구글 드라이브·문서·스프레드시트·프레젠테이션·설문지, 노션, 피그마, 캔바, 미리캔버스, 원드라이브, 네이버 MYBOX, 드롭박스, 슬랙, 트렐로, 지라·컨플루언스(`atlassian.net`), 눈누·언스플래시 같은 디자인 소스 |
| 들어가는 것 | 내가(또는 팀이) 만든 파일·문서가 들어 있는 곳, 설문·발표 도구, PDF 도구, 디자인 도구와 디자인 소스(글꼴, 사진, 아이콘, 색) |
| 안 들어가는 것 | 메일·캘린더·화상 회의·메신저(→ SNS·소통, 슬랙만 예외), 코드 저장소(→ 개발), 구글 Colab(→ 개발), AI 도구(→ AI 도구) |

경계 규칙

- 구글은 서비스별 주소로 나눈다. `docs.google.com`·`drive.google.com`·`fonts.google.com`은 문서·협업, `colab.research.google.com`은 개발, `mail.google.com`은 SNS·소통, 검색(`google.com`)은 검색·포털이다.
- 노션에 공개한 페이지(`notion.site`)는 내용이 포트폴리오든 강의 노트든 문서·협업이다.
- **피그마·캔바·미리캔버스 같은 디자인 도구도 문서·협업이다.** "만들고 공유하는 도구"라서 여기에 둔다. 설문 응답자에 디자인 계열 학과가 여럿 있어 넣었다. (제안 #8)
- **디자인 소스(눈누, 언스플래시, 픽사베이, 플랫아이콘, 비핸스 등)도 문서·협업이다.** (12/2 결정) 과제·발표 자료를 만들 때 가져다 쓰는 재료라서, 만드는 도구와 같은 폴더에 있는 것이 쓰기 편하다.
- **슬랙은 문서·협업이다.** (제안 #9 유지) 팀 프로젝트의 작업 공간으로 쓰기 때문이다. 디스코드·Zoom·잔디는 SNS·소통이다(3-11).

### 3-5. 개발

| 항목 | 내용 |
|---|---|
| 정의 | 코드를 올리거나, 문제를 풀거나, 코드에 대해 찾아보거나, 서비스를 배포하는 사이트 |
| 대표 사이트 | GitHub, GitLab, 백준(`acmicpc.net`), solved.ac, 프로그래머스, LeetCode, SW Expert Academy, Stack Overflow, MDN, 구글 Colab, 캐글, npm, PyPI, 각 언어·프레임워크 공식 문서, AWS·Azure·구글 클라우드 콘솔, OpenAI·Anthropic API 콘솔 |
| 들어가는 것 | 코드 저장소, 코딩 테스트·문제 풀이, 공식 개발 문서, 코드 질문·답변, 코드 실행 환경, 클라우드·배포 콘솔, 개발 도구 |
| 안 들어가는 것 | 개발 블로그(→ 블로그·글), 코딩 강의 플랫폼(→ 동영상), YouTube의 코딩 영상(→ 동영상), 개발자 채용 사이트(→ 취업), 개발자 게시판 OKKY(→ 커뮤니티), AI 채팅(→ AI 도구) |

경계 규칙

- **"개발에 관한 글"이 아니라 "개발하는 사이트"만 넣는다.** 주제가 코딩이라는 이유만으로 개발에 넣지 않는다.
- 프로그래머스는 강의·채용 메뉴가 있어도 사이트 전체를 개발로 둔다. 대표 용도가 코딩 테스트이기 때문이다.
- Stack Overflow는 여러 사람이 글을 올리지만, 코드 질문·답변이 사이트의 종류 자체라서 개발이다. OKKY 같은 개발자 게시판은 형태가 게시판이므로 커뮤니티로 둔다. (제안 #6)
- `github.com`은 개발, `github.io`는 블로그·글이다. 주소가 다르다.
- **AI 회사의 API 콘솔은 개발, 채팅은 AI 도구다.** (12/2 결정) `platform.openai.com`·`console.anthropic.com`·`aistudio.google.com`은 개발, `chatgpt.com`·`claude.ai`·`gemini.google.com`은 AI 도구.

### 3-6. 취업

| 항목 | 내용 |
|---|---|
| 정의 | 채용·인턴·대외활동·공모전 정보를 찾고 지원하는 사이트, 그리고 취업에 쓰는 시험·자격증·봉사 실적을 접수하는 사이트 |
| 대표 사이트 | 사람인, 잡코리아, 링커리어, 원티드, 잡플래닛, 인크루트, 자소설닷컴, 캐치, 고용24, 캠퍼스픽, 위비티, 알바몬, 알바천국, 링크드인, Q-Net, YBM 토익, OPIc, 1365 자원봉사, VMS |
| 들어가는 것 | 채용 공고 사이트, 기업 리뷰·연봉 정보, 자기소개서 도구, 대외활동·공모전 모음, 아르바이트 공고, 공공기관 채용, 자격증·어학 시험 접수, 봉사 활동 신청·실적 |
| 안 들어가는 것 | 직장인 익명 게시판(블라인드 → 커뮤니티), 취업 준비 네이버 카페(→ 커뮤니티), 취업 후기 블로그(→ 블로그·글), 학교 취업지원센터(`.ac.kr` → 학교), 시험 강의(해커스 → 동영상) |

경계 규칙

- 링커리어가 취업에 들어 있으므로(계획서 2-7), 같은 종류인 대외활동·공모전 사이트도 취업으로 둔다. (제안 #3)
- 기업이 직접 운영하는 채용 페이지는 회사마다 주소가 달라 분류표에 다 넣을 수 없다. 제목 키워드("채용", "인턴", "공고", "입사지원" …)로 잡고 "확인 필요"를 붙인다. 채용 솔루션의 회사별 페이지(`회사.career.greetinghr.com`, `회사.ninehire.site`)도 첫 화면이 없어 분류표에서 뺐으므로 키워드로만 잡힌다.
- 링크드인은 SNS 성격이 있지만 대학생에게는 구직 용도가 커서 취업으로 둔다. (제안 #7)
- **자격증·어학 시험 접수는 취업이다.** (12/2 결정) Q-Net, 대한상공회의소 자격평가, 한국사능력검정, YBM 토익 접수(`exam.ybmnet.co.kr`, `toeic.co.kr`), OPIc, TEPS, JLPT는 대학생이 취업 준비로 쓰는 곳이다. 같은 시험의 **강의**(해커스, 시원스쿨)는 동영상이다(3-2).
- **봉사 활동(1365, VMS)은 취업이다.** (12/2 결정) 대학생이 봉사 시간을 채우는 이유가 대부분 스펙·장학이라서, 생활보다 취업에 둔다.

### 3-7. 쇼핑

| 항목 | 내용 |
|---|---|
| 정의 | 물건을 사는 사이트 |
| 대표 사이트 | 쿠팡, 11번가, G마켓, 옥션, SSG, 무신사, 29CM, 지그재그, 에이블리, 올리브영, 네이버 쇼핑·스마트스토어, 다나와, 당근, 번개장터, 알리익스프레스, 아마존, 교보문고, YES24, 알라딘, 카카오 선물하기 |
| 들어가는 것 | 종합몰, 패션·뷰티몰, 가격 비교, 중고 거래, 온라인 서점, 홈쇼핑, 선물하기 |
| 안 들어가는 것 | 할인 정보를 올리는 게시판(뽐뿌 → 커뮤니티), 음식 배달(→ 음식·맛집), 영화·공연 예매(→ 생활), 숙소·항공권(→ 여행), 강의 결제(→ 동영상), 웹툰·웹소설 결제(→ 취미·여가) |

경계 규칙

- 네이버는 `shopping.naver.com`, `smartstore.naver.com`, `brand.naver.com`만 쇼핑이다. 카카오는 `gift.kakao.com`, `store.kakao.com`만 쇼핑이다.
- 중고 거래와 온라인 서점도 물건을 사는 곳이므로 쇼핑이다. (제안 #10)
- **물건이 아닌 것은 각자의 카테고리로 간다.** (12/2 결정) v2까지는 예매·배달·여행을 분류 안 됨으로 두었다(제안 #11). v3에서는 영화·공연 예매는 생활, 음식 배달은 음식·맛집, 숙소·항공권은 여행이다.
- YES24는 쇼핑이지만 YES24 티켓(`ticket.yes24.com`)은 더 긴 주소라 생활이다. 멜론(`melon.com`, 취미·여가)과 멜론티켓(`ticket.melon.com`, 생활)도 같다.

### 3-8. 커뮤니티

| 항목 | 내용 |
|---|---|
| 정의 | 여러 사람이 같은 게시판에 글을 올리는 사이트 |
| 대표 사이트 | 네이버 카페, 다음 카페, 디시인사이드, 레딧, 에펨코리아, 더쿠, 클리앙, 루리웹, 인벤, 뽐뿌, 블라인드, OKKY, 오르비, 퀘이사존, 네이버 밴드 |
| 들어가는 것 | 게시판·갤러리·카페 형태의 사이트. 주제(게임, 스포츠, 취업, 개발, 쇼핑 정보, 입시)는 보지 않는다 |
| 안 들어가는 것 | 에브리타임(→ 학교), Stack Overflow(→ 개발), 인스타그램·X 같은 SNS와 디스코드 같은 메신저(→ SNS·소통), 나무위키·위키백과·지식iN(→ 뉴스·지식) |

경계 규칙

- **주제와 관계없이 게시판이면 여기다.** 블로그·글의 "주제와 관계없이 블로그면 여기"와 짝을 이룬다.
- **게임·스포츠 게시판도 커뮤니티다.** (12/2 결정) 인벤·루리웹(게임), 엠엘비파크(야구)는 주제가 취미·여가여도 형태가 게시판이라 커뮤니티다. 게임 자체(스팀, 넥슨)와 경기 정보(KBO, 전적 검색)는 취미·여가다(3-13).
- SNS(인스타그램, X, 페이스북, 스레드)는 게시판이 아니라 개인 피드라서 커뮤니티가 아니라 SNS·소통이다. (제안 #4, 12/2 결정)
- 네이버 밴드(`band.us`)는 모임 단위 게시판이라 커뮤니티다.
- 위키는 여러 사람이 쓰지만 게시판이 아니라 문서 모음이므로 뉴스·지식이다(3-14). 지식iN·Quora도 질문·답변을 모은 지식 사이트라 뉴스·지식이다.

### 3-9. AI 도구

| 항목 | 내용 |
|---|---|
| 정의 | AI와 대화하거나 AI로 결과물(글, 요약, 그림, 영상, 음악)을 만드는 사이트 (v3 새로 만듦) |
| 대표 사이트 | ChatGPT(`chatgpt.com`), Claude(`claude.ai`), Gemini(`gemini.google.com`), NotebookLM, Copilot, 퍼플렉시티, 뤼튼, 라이너, 딥시크, 그록, 미드저니, 수노 |
| 들어가는 것 | AI 채팅, AI 검색, AI 요약·PDF 도구, AI 그림·영상·음악 생성 |
| 안 들어가는 것 | AI API 콘솔·개발 문서(→ 개발), AI 번역기 DeepL·파파고(→ 뉴스·지식), Hugging Face(→ 개발) |

경계 규칙

- **대화하거나 만드는 화면이면 AI 도구, 코드로 부르는 화면이면 개발이다.** (12/2 결정) `chatgpt.com`은 AI 도구, `platform.openai.com`은 개발.
- 구글 AI 서비스는 서비스별 주소라 `google.com`(검색·포털)보다 긴 주소가 이긴다. `gemini.google.com`, `notebooklm.google.com`, `notebook.google.com`(NotebookLM의 새 주소)은 AI 도구다.
- 번역기는 AI를 쓰더라도 사전과 함께 쓰는 도구라 뉴스·지식에 둔다(3-14).

### 3-10. 논문·학술

| 항목 | 내용 |
|---|---|
| 정의 | 논문과 학술 자료를 찾고 읽는 사이트 (v3 새로 만듦) |
| 대표 사이트 | RISS, DBpia, KCI, KISS, 구글 학술검색, Semantic Scholar, arXiv, ResearchGate, ScienceDirect, IEEE Xplore, ACM DL, PubMed |
| 들어가는 것 | 논문 검색, 학술지 사이트, 출판사의 논문 페이지, 프리프린트 |
| 안 들어가는 것 | 학교 도서관(`.ac.kr` → 학교), 위키·백과사전(→ 뉴스·지식), 레퍼런스 관리를 위한 문서 도구(Overleaf → 문서·협업) |

경계 규칙

- 학교 도서관을 거쳐 들어간 논문이라도 주소가 출판사(`sciencedirect.com` 등)면 논문·학술이다. 주소가 `.ac.kr`(학교 프록시)이면 학교다.
- `nature.com`처럼 뉴스와 논문이 섞인 학술지 사이트도 논문·학술로 둔다.
- 제목 키워드 "논문", "학술지"는 분류표에 없는 학술 사이트를 잡기 위한 것이다. 블로그의 "논문 쓰는 법" 글은 블로그 주소에서 먼저 멈추므로 키워드를 보지 않는다.

### 3-11. SNS·소통

| 항목 | 내용 |
|---|---|
| 정의 | 사람과 연락하고 소식을 나누는 사이트: SNS, 메일, 캘린더, 메신저, 화상 회의 (v3 새로 만듦) |
| 대표 사이트 | 인스타그램, X(트위터), 페이스북, 스레드, 핀터레스트, Gmail, 구글 캘린더, 네이버 메일·캘린더, Outlook, 디스코드, Zoom, 구글 Meet, Teams, 잔디 |
| 들어가는 것 | SNS 피드, 웹 메일, 웹 캘린더, 웹 메신저, 화상 회의 |
| 안 들어가는 것 | 게시판·카페(→ 커뮤니티), 슬랙(→ 문서·협업), 링크드인(→ 취업), 틱톡(→ 동영상) |

경계 규칙

- **SNS는 SNS·소통이다.** (제안 #4의 12/2 결정) v2까지는 분류 안 됨이었다.
- **메신저·회의는 슬랙만 문서·협업, 나머지는 SNS·소통이다.** (제안 #9의 12/2 결정) 디스코드·Zoom·Meet·Teams·잔디는 SNS·소통. 슬랙은 팀 프로젝트의 작업 공간이라 v2대로 문서·협업에 둔다.
- 메일·캘린더는 포털 서비스별 주소(`mail.google.com`, `mail.naver.com`)라 검색·포털보다 긴 주소가 이긴다.
- 핀터레스트는 이미지 모음이지만 SNS로 둔다. 디자인 소스로 쓰는 사람은 2단계에서 옮긴다.

### 3-12. 생활

| 항목 | 내용 |
|---|---|
| 정의 | 일상 생활의 일을 처리하는 사이트: 지도·교통, 영화·공연 예매, 날씨, 공공 민원, 집 구하기 (v3 새로 만듦) |
| 대표 사이트 | 네이버 지도, 카카오맵, 코레일, SRT, 고속버스, CGV, 메가박스, 롯데시네마, 인터파크 티켓, 티켓링크, YES24 티켓, 기상청, 정부24, 홈택스, 병무청, 복지로, 직방, 다방, 네이버 부동산, 청약홈, LH |
| 들어가는 것 | 지도, 기차·버스 예매, 영화·공연 예매, 날씨, 정부·세금·민원, 부동산·청약 |
| 안 들어가는 것 | 숙소·항공권(→ 여행), 음식 배달(→ 음식·맛집), 은행·카드(→ 금융), 병원·건강보험(→ 건강·운동), 장학금(한국장학재단 → 학교), 봉사(1365 → 취업) |

경계 규칙

- **인터파크 티켓은 생활, 인터파크 투어는 여행이다.** (12/2 결정) `tickets.interpark.com`은 생활, `travel.interpark.com`은 여행. 둘 다 NOL(`nol.yanolja.com`)로 옮겨 가는 중이라, 새 주소는 `yanolja.com`에 맞아 여행이 된다(2번 알려진 한계).
- **청약홈·LH·SH는 생활이다.** (12/2 결정) 집을 구하는 일은 금융보다 생활에 가깝다.
- 기차·고속버스는 생활(국내 이동), 비행기는 여행이다.
- `gov.kr`(정부24)은 정부 사이트 전체가 아니라 `gov.kr`과 그 하위 주소만 맞는다. `kosaf.go.kr`처럼 `.go.kr`로 끝나는 다른 기관은 각자의 분류표 항목을 따른다.

### 3-13. 취미·여가

| 항목 | 내용 |
|---|---|
| 정의 | 쉬는 시간에 즐기는 콘텐츠: 웹툰·웹소설, 음악, 게임, 스포츠 (v3 새로 만듦) |
| 대표 사이트 | 네이버 웹툰(`comic.naver.com`), 카카오웹툰, 카카오페이지, 리디, 멜론, 지니, 벅스, 스포티파이, 스팀, 에픽게임즈, 넥슨, 리그 오브 레전드, OP.GG, 네이버 스포츠, KBO, K리그, ESPN |
| 들어가는 것 | 웹툰·웹소설·전자책, 음악·팟캐스트 스트리밍, 게임 사이트·전적 검색, 스포츠 경기 정보·스포츠 뉴스 |
| 안 들어가는 것 | 게임·스포츠 게시판(인벤, 엠엘비파크 → 커뮤니티), 영상·OTT(→ 동영상), 공연 예매(멜론티켓 → 생활), 운동 기록(스트라바 → 건강·운동) |

경계 규칙

- **스포츠 뉴스는 취미·여가다.** (12/2 결정) `sports.news.naver.com`은 `news.naver.com`(뉴스·지식)보다 긴 주소라 이쪽이 이긴다. 스포츠 신문(스포츠조선, 스포츠서울, OSEN)도 취미·여가다.
- 게임 게시판은 커뮤니티(3-8). 게임 회사·스토어·전적 검색은 취미·여가.
- 리디(`ridibooks.com`)는 전자책을 사는 곳이지만 웹소설·웹툰을 보는 용도가 커서 취미·여가로 둔다. 종이책 서점(교보문고, YES24, 알라딘)은 쇼핑이다.

### 3-14. 뉴스·지식

| 항목 | 내용 |
|---|---|
| 정의 | 소식과 지식을 찾아 읽는 사이트: 뉴스, 위키·백과사전, 질문·답변, 사전·번역 (v3 새로 만듦) |
| 대표 사이트 | 네이버 뉴스, 다음 뉴스, 구글 뉴스, 연합뉴스, 언론사 사이트, 나무위키, 위키백과, 네이버 지식iN, 지식백과, Quora, 파파고, 구글 번역, DeepL, 네이버 사전, 표준국어대사전 |
| 들어가는 것 | 포털 뉴스, 언론사, IT 뉴스, 위키, 백과사전, 질문·답변, 사전, 번역기 |
| 안 들어가는 것 | 스포츠 뉴스(→ 취미·여가), 논문(→ 논문·학술), 개인 블로그(→ 블로그·글), 게시판(→ 커뮤니티) |

경계 규칙

- **네이버 사전·파파고는 뉴스·지식이다.** (12/2 결정) 사전과 번역은 "모르는 것을 찾아보는" 용도라 위키·백과와 같은 곳에 둔다.
- **지식iN·Quora는 뉴스·지식이다.** (12/2 결정) 질문·답변을 모은 지식 사이트라 게시판(커뮤니티)으로 보지 않는다.
- 뉴스 기사 제목에 "특가", "채용"이 들어 있어도 뉴스 사이트가 분류표에 있으므로 ①에서 멈춘다. v11~v2에서 "분류하지 않는 사이트"로 막던 것을 v3에서는 뉴스·지식 분류표가 맡는다.
- 다음 뉴스 기사는 `v.daum.net` 주소다. 첫 화면이 없는 주소라 주소 확인은 기사 주소로 한다(`check-sites.mjs`의 `SAMPLE_PATHS`).

### 3-15. 금융

| 항목 | 내용 |
|---|---|
| 정의 | 돈을 관리하는 사이트: 은행, 카드, 증권, 가상자산, 간편결제, 자산 관리 (v3 새로 만듦) |
| 대표 사이트 | 토스, 카카오뱅크, KB국민은행, 신한은행, 우리은행, 하나은행, 케이뱅크(`kbanknow.com`), 카드사, 키움증권, 미래에셋, 업비트, 빗썸, 네이버페이, 카카오페이, 뱅크샐러드, Npay 증권 |
| 들어가는 것 | 인터넷 뱅킹, 카드 명세, 증권·주식 정보, 가상자산 거래소, 간편결제 내역, 신용 조회 |
| 안 들어가는 것 | 홈택스·위택스(세금 → 생활), 쇼핑몰 결제 페이지(→ 쇼핑), 경제 뉴스(→ 뉴스·지식) |

경계 규칙

- 네이버의 금융 주소(`finance.naver.com`, `stock.naver.com`, `pay.naver.com`)는 `naver.com`(검색·포털)보다 길어 금융이다.
- 세금 신고는 돈과 관련 있지만 정부 민원이라 생활이다(3-12).
- 은행과 증권을 나누고 싶으면 2단계에서 나눈다(원칙 0).

### 3-16. 여행

| 항목 | 내용 |
|---|---|
| 정의 | 여행을 계획하고 예약하는 사이트: 숙소, 항공, 여행 상품, 여행 정보 (v3 새로 만듦) |
| 대표 사이트 | 야놀자, 여기어때, 에어비앤비, 부킹닷컴, 아고다, 스카이스캐너, 트립닷컴, 마이리얼트립, 대한항공, 아시아나항공, 제주항공, 클룩, 트립어드바이저, 하나투어, 인터파크 투어, 대한민국 구석구석, 해외안전여행 |
| 들어가는 것 | 숙소·항공권 예약, 여행 상품, 여행 정보, 공항, 항공편 조회 |
| 안 들어가는 것 | 기차·고속버스(→ 생활), 지도(→ 생활), 맛집(→ 음식·맛집), 공연 예매(→ 생활) |

경계 규칙

- **인터파크 투어는 여행, 인터파크 티켓은 생활이다.** (12/2 결정, 3-12)
- 항공사가 이름을 바꾸면(티웨이항공 → 트리니티항공) 새 주소를 더하고, 옛 주소가 열리는 동안은 남긴다.

### 3-17. 음식·맛집

| 항목 | 내용 |
|---|---|
| 정의 | 음식을 주문하거나 맛집을 찾는 사이트 (v3 새로 만듦) |
| 대표 사이트 | 배달의민족, 쿠팡이츠, 요기요, 땡겨요, 캐치테이블, 다이닝코드, 식신, 만개의레시피, 스타벅스, 도미노피자, BBQ, 교촌 |
| 들어가는 것 | 음식 배달, 식당 예약·맛집 검색, 레시피, 프랜차이즈 주문 |
| 안 들어가는 것 | 장보기 쇼핑몰(컬리, 홈플러스 → 쇼핑), 여행지 정보(→ 여행) |

경계 규칙

- 쿠팡이츠(`coupangeats.com`)는 음식·맛집, 쿠팡(`coupang.com`)은 쇼핑이다. 점 단위 비교라 서로 맞지 않는다.
- 장보기(식재료 쇼핑몰)는 물건을 사는 곳이라 쇼핑이다.

### 3-18. 건강·운동

| 항목 | 내용 |
|---|---|
| 정의 | 병원·건강 정보와 운동 기록 사이트 (v3 새로 만듦) |
| 대표 사이트 | 국민건강보험, 굿닥, 똑닥, 하이닥, 질병관리청, 서울아산병원, 서울대병원, 세브란스, 삼성서울병원, 건강보험심사평가원, 응급의료포털, 스트라바, 가민 커넥트, 국민체력100 |
| 들어가는 것 | 병원 예약·정보, 약 정보, 건강보험, 운동 기록, 체력 측정 |
| 안 들어가는 것 | 스포츠 경기 정보(→ 취미·여가), 운동용품 쇼핑(나이키 → 쇼핑) |

경계 규칙

- 대학병원이 `.ac.kr` 주소를 쓰면 학교가 된다(주소 끝 규칙). 분류표에는 `.ac.kr`이 아닌 병원 주소만 넣었다.
- 운동을 보는 것은 취미·여가, 하는 것은 건강·운동이다.

### 3-19. 검색·포털

| 항목 | 내용 |
|---|---|
| 정의 | 검색 엔진과 포털의 첫 화면·검색 결과 (v3 새로 만듦) |
| 대표 사이트 | 네이버(`naver.com`), 다음(`daum.net`), 구글(`google.com`, `google.co.kr`), 네이트, 줌, 야후, 빙, 덕덕고 |
| 들어가는 것 | 포털 첫 화면, 검색 결과(`search.naver.com`, `google.com/search`), 분류표에 없는 포털 하위 서비스 |
| 안 들어가는 것 | 포털의 서비스별 주소(블로그, 카페, 지도, 메일, 뉴스, 웹툰 …)는 각자의 카테고리, 구글 사이트·로그인 페이지(→ 분류 안 됨) |

경계 규칙

- **포털 최상위 주소는 검색·포털이다.** (12/2 결정) 서비스별 주소가 분류표에 있어 더 긴 주소가 이긴다(2번). 그래서 이 카테고리는 "포털에서 다른 카테고리에 맞지 않는 나머지"가 모인다.
- 용도가 제각각인 하위 주소(`sites.google.com`)와 로그인·계정 페이지(`accounts.google.com`, `myaccount.google.com`, `nid.naver.com`)는 분류하지 않는 사이트다(10-6).
- 알려진 한계: 구글 지도(`google.com/maps`)는 호스트가 `google.com`이라 검색·포털이 된다. 옛 주소 `maps.google.com`만 생활이다.
- 서비스가 끝나 분류표에서 뺀 포털 하위 주소(네이버 포스트 등)의 옛 북마크도 여기로 온다.

---

## 4. 주소 끝 규칙

| 주소 끝 | 카테고리 | 비고 |
|---|---|---|
| `.ac.kr` | 학교 | 계획서 2-6. 분류표에 없을 때만 적용되므로, 분류표에는 `.ac.kr` 주소를 넣지 않는다 |
| `.edu` | 학교 | 제안. 해외 대학과 일부 국내 대학(`.edu`를 쓰는 학교)용 |

`.go.kr`(정부), `.or.kr`(기관)은 종류가 섞여 있어 규칙을 두지 않는다.

---

## 5. 제목 키워드

분류표와 주소 끝으로 정하지 못한 북마크에만 적용한다. (계획서 2-7)

| 카테고리 | 키워드 |
|---|---|
| 학교 | 학사, 수강신청, 수강 신청, 장학, 학과, 강의계획서, 수업계획서, 졸업요건, 휴학, 복학, 등록금 |
| 동영상 | 강의, 강좌, 인강, 부트캠프 |
| 개발 | 코딩, 알고리즘, 프로그래밍, 깃허브, 디버깅 |
| 취업 | 채용, 인턴, 공고, 자소서, 면접, 자기소개서, 이력서, 입사지원, 공채, 취준, 대외활동, 공모전, 자격증, 토익, 토플 |
| 쇼핑 | 구매, 할인, 특가, 최저가, 장바구니, 핫딜 |
| 논문·학술 | 논문, 학술지 |

블로그·글, 문서·협업, 커뮤니티, AI 도구, SNS·소통, 생활, 취미·여가, 뉴스·지식, 금융, 여행, 음식·맛집, 건강·운동, 검색·포털은 키워드가 없다. 이 카테고리들은 제목이 아니라 사이트 형태로 정해지는 카테고리라서, 제목만으로는 알 수 없다.

적용 방법

- 제목에 키워드가 **들어 있으면** 맞은 것으로 본다. **띄어쓰기는 없애지 않고 그대로 비교한다**(10월 7일 확정, 9번 표 18번). 띄어쓰기를 없애면 "꼭 가야 할 인기 맛집"이 "할인"에 걸리는 식의 오분류가 생긴다. 띄어 쓴 표기가 필요하면 키워드에 따로 넣는다(예: "수강 신청"). 영문 키워드를 추가한다면 대소문자를 구분하지 않는다.
- 제목이 여러 카테고리의 키워드에 맞으면 `categories.json`에 **먼저 적힌 카테고리**를 따른다. (제안 #15. 예: "인턴 대비 알고리즘 강의"는 동영상·개발·취업에 모두 맞아 2번째인 동영상, "토익 인강 무료 체험"은 동영상·취업에 맞아 동영상, "2학기 강의계획서"는 학교·동영상에 맞아 1번째인 학교)
- 키워드로 정해진 북마크는 항상 "확인 필요"가 붙는다. (F06-05)

알려진 오분류 (정답지에 일부러 넣어 수치로 확인한다)

| 제목 예 | 키워드 | 붙는 카테고리 | 실제 |
|---|---|---|---|
| 컴퓨터공학과 - 나무위키 | 학과 | 학교 | 위키 문서 |
| 수학과 과학의 역사 | 학과 ("수**학과**") | 학교 | 관계없음 |
| 항공사 특가 경쟁 과열 (뉴스 기사) | 특가 | 쇼핑 | 뉴스 기사 |
| 신뢰를 공고히 하는 법 | 공고 | 취업 | 관계없음 |
| 졸업 논문 쓰는 법 (자기 도메인 블로그) | 논문 | 논문·학술 | 블로그 글 |

나무위키와 네이버 뉴스는 v3에서 뉴스·지식 분류표에 있으므로 제목 키워드를 보지 않아 위 표의 첫째·셋째 오분류가 생기지 않는다(정답지 22, 29, 37번). 같은 제목이 분류표에 없는 사이트에 있으면 여전히 오분류되고, "확인 필요"로 알린다.

---

## 6. 분류 안 됨이 정답인 사이트

v3에서 대부분의 종류에 카테고리가 생겼다(뉴스·위키 → 뉴스·지식, AI → AI 도구, 메일·SNS → SNS·소통, 지도·예매·공공 → 생활, 웹툰·음악·게임 → 취미·여가, 은행 → 금융, 포털 → 검색·포털). 남는 것은 아래뿐이다. 제목 키워드에 걸리지 않는 한 분류 안 됨이 된다.

| 종류 | 예 | 분류 안 됨인 이유 |
|---|---|---|
| 로그인·계정 페이지 | 구글 계정(`accounts.google.com`, `myaccount.google.com`), 네이버 로그인(`nid.naver.com`) | 어느 서비스로 들어가는 길인지 알 수 없다. 10-6의 분류하지 않는 사이트라 제목 키워드도 보지 않는다 |
| 구글 사이트 | `sites.google.com/…` | 만든 사람마다 용도가 다르다(학과 홈페이지, 포트폴리오, 동아리). 10-6 |
| 자기 도메인 사이트 | 개인 블로그 `myname.dev`, 회사 홈페이지, 배포된 사이트(`vercel.app`, `netlify.app`, `web.app`) | 주소로 종류를 알 수 없다 |
| 주소로 알 수 없는 것 | `localhost`, IP 주소, `file://` | 내 컴퓨터나 내부망의 주소다 |

---

## 7. 헷갈리는 경우 예시

주소의 `example`과 `…`는 자리 표시다. 모두 지금 `categories.json`과 `classify`로 돌려 본 결과다(2026-12-02).

### 7-1. 같은 회사, 다른 카테고리

| 북마크 (제목 · 주소) | 결과 | 맞은 단계 | 이유 |
|---|---|---|---|
| NAVER · `www.naver.com` | 검색·포털 | ① | 포털 최상위 주소 (12/2 결정) |
| 바로링크 - 네이버 검색 · `search.naver.com/…` | 검색·포털 | ① | 분류표에 없는 하위 주소라 `naver.com`에 맞음 |
| 맛집 탐방 기록 : 네이버 블로그 · `blog.naver.com/…` | 블로그·글 | ① | `naver.com`보다 긴 주소가 이김 |
| 맛집 탐방 기록 · `m.blog.naver.com/…` | 블로그·글 | ① | 하위 주소도 같은 항목 |
| 컴공 취준 모임 : 네이버 카페 · `cafe.naver.com/…` | 커뮤니티 | ① | 모두의 게시판. 주제(취업)는 보지 않음 |
| 네이버 지도 · `map.naver.com/…` | 생활 | ① | |
| 네이버 웹툰 · `comic.naver.com/…` | 취미·여가 | ① | |
| 항공사 특가 경쟁 과열 - 네이버 뉴스 · `n.news.naver.com/…` | 뉴스·지식 | ① | `news.naver.com`의 하위 주소. 제목의 "특가"는 보지 않음 |
| 손흥민 골 - 네이버 스포츠 · `sports.news.naver.com/…` | 취미·여가 | ① | `news.naver.com`보다 긴 주소 |
| 치지직 · `chzzk.naver.com/…` | 동영상 | ① | |
| 네이버 쇼핑 · `shopping.naver.com/…` | 쇼핑 | ① | |
| 네이버 로그인 · `nid.naver.com/…` | 분류 안 됨 | ① 분류하지 않는 사이트 | `naver.com`(검색·포털)에 끌려가지 않게 |
| 바로링크 - Google 검색 · `www.google.com/search?q=…` | 검색·포털 | ① | |
| 서울역 - Google 지도 · `www.google.com/maps/…` | 검색·포털 | ① | 알려진 한계. 경로는 보지 않음 |
| 조별과제 발표 자료 - Google Slides · `docs.google.com/…` | 문서·협업 | ① | |
| 실습3.ipynb - Colab · `colab.research.google.com/…` | 개발 | ① | 더 긴 주소 항목. 코드 실행 환경 |
| 받은편지함 - Gmail · `mail.google.com/…` | SNS·소통 | ① | |
| 동아리 홈페이지 · `sites.google.com/view/…` | 분류 안 됨 | ① 분류하지 않는 사이트 | 만든 사람마다 용도가 다름 |
| 쿠팡 · `www.coupang.com` | 쇼핑 | ① | |
| 쿠팡플레이 · `www.coupangplay.com` | 동영상 | ① | 주소가 다르면 따로 봄 |
| 쿠팡이츠 · `www.coupangeats.com` | 음식·맛집 | ① | 점 단위 비교라 `coupang.com`에 맞지 않음 |
| YES24 · `www.yes24.com` | 쇼핑 | ① | |
| 뮤지컬 예매 - YES24 티켓 · `ticket.yes24.com/…` | 생활 | ① | `yes24.com`보다 긴 주소 |
| user/repo · `github.com/…` | 개발 | ① | |
| 김OO의 개발 블로그 · `example.github.io` | 블로그·글 | ① | `github.io`는 다른 주소 |

### 7-2. 내용과 사이트 종류가 다를 때

| 북마크 (제목 · 주소) | 결과 | 맞은 단계 | 이유 |
|---|---|---|---|
| 자료구조 강의 1강 - YouTube · `youtube.com/watch?v=…` | 동영상 | ① | 제목의 "강의"는 보지 않음 |
| (공유 링크) · `youtu.be/…` | 동영상 | ① | 짧은 주소도 분류표에 넣음 |
| 스프링 입문 강의 · `inflearn.com/course/…` | 동영상 | ① | 강의 플랫폼도 동영상 (12/2 결정) |
| 운영체제 \| K-MOOC · `kmooc.kr/…` | 동영상 | ① | 대학 강의지만 `.ac.kr`이 아님 |
| 해커스토익 · `champ.hackers.com` | 동영상 | ① | 시험 강의 |
| 토익 접수 · `exam.ybmnet.co.kr/…` | 취업 | ① | 시험 접수 (12/2 결정) |
| 정보처리기사 원서접수 - Q-Net · `q-net.or.kr/…` | 취업 | ① | 자격증 접수 (12/2 결정) |
| 1365 자원봉사포털 · `1365.go.kr` | 취업 | ① | 봉사 (12/2 결정) |
| 온라인 강의실 · `lms.example.ac.kr/…` | 학교 | ② | `.ac.kr`. 제목의 "강의"는 보지 않음 |
| 홍길동 교수 연구실 · `cs.example.ac.kr/~…` | 학교 | ② | `.ac.kr`이면 내용과 관계없이 학교 |
| 에브리타임 · `everytime.kr/…` | 학교 | ① | 게시판이지만 대학 생활 전용 |
| 다익스트라 알고리즘 정리 · `velog.io/@…` | 블로그·글 | ① | 주제가 코딩이어도 블로그 |
| 삼성 인턴 면접 후기 · `example.tistory.com/…` | 블로그·글 | ① | 제목의 "인턴", "면접"은 보지 않음 |
| 코딩테스트 고득점 Kit · `school.programmers.co.kr/…` | 개발 | ① | 강의 메뉴가 있어도 사이트 전체를 개발 |
| How do I undo a commit? · `stackoverflow.com/questions/…` | 개발 | ① | 코드 질문·답변 |
| 신입 개발자 질문 · `okky.kr/…` | 커뮤니티 | ① | 형태가 게시판 |
| 롤 게시판 - 인벤 · `inven.co.kr/…` | 커뮤니티 | ① | 게임 주제여도 게시판 (12/2 결정) |
| OP.GG · `op.gg/…` | 취미·여가 | ① | 게임 전적 검색 |
| 뽐뿌 핫딜 게시판 · `ppomppu.co.kr/…` | 커뮤니티 | ① | 할인 정보지만 게시판 |
| 백엔드 개발자 채용 · `wanted.co.kr/wd/…` | 취업 | ① | 개발 직군이어도 채용 사이트 |
| 눈누 · `noonnu.cc/…` | 문서·협업 | ① | 디자인 소스 (12/2 결정) |
| 슬랙 · `app.slack.com/…` | 문서·협업 | ① | 제안 #9 유지 |
| 디스코드 · `discord.com/channels/…` | SNS·소통 | ① | 메신저 (12/2 결정) |
| 파파고 · `papago.naver.com` | 뉴스·지식 | ① | 번역 (12/2 결정) |
| 지식iN · `kin.naver.com/…` | 뉴스·지식 | ① | 질문·답변 (12/2 결정) |
| ChatGPT · `chatgpt.com` | AI 도구 | ① | |
| API keys - OpenAI · `platform.openai.com/…` | 개발 | ① | API 콘솔은 개발 |
| RISS 통합검색 · `riss.kr/…` | 논문·학술 | ① | |
| 정부24 · `gov.kr` | 생활 | ① | |
| 청약홈 · `applyhome.co.kr` | 생활 | ① | (12/2 결정) |
| 공연 예매 - 인터파크 티켓 · `tickets.interpark.com/…` | 생활 | ① | (12/2 결정) |
| 해외 패키지 - 인터파크 투어 · `travel.interpark.com/…` | 여행 | ① | (12/2 결정) |
| 토스 · `toss.im` | 금융 | ① | |
| 대한항공 · `koreanair.com` | 여행 | ① | |
| 배달의민족 · `baemin.com` | 음식·맛집 | ① | |
| 똑닥 · `ddocdoc.com` | 건강·운동 | ① | |

### 7-3. 제목 키워드로만 정해지는 경우 (모두 "확인 필요")

| 북마크 (제목 · 주소) | 결과 | 맞은 단계 | 이유 |
|---|---|---|---|
| 2026 하반기 신입 채용 \| OO그룹 · `careers.example.com/…` | 취업 | ③ "채용" | 기업 채용 페이지는 분류표에 없음 |
| 토익 인강 무료 체험 · `example-edu.co.kr/…` | 동영상 | ③ "인강" | "토익"(취업)에도 맞지만 동영상이 먼저 |
| 수강신청 시스템 · `sugang.example.com/…` | 학교 | ③ "수강신청" | `.ac.kr`이 아닌 학교 시스템 |
| 컴퓨터공학과 - 나무위키 · `namu.wiki/w/…` | 뉴스·지식 | ① `namu.wiki` | 키워드까지 가지 않음. v10까지는 "학과"에 걸려 학교가 되던 오분류 |
| 노트북 특가 모음 · `example-deal.kr/…` | 쇼핑 | ③ "특가" | |
| 딥러닝 논문 리뷰 모음 · `example.com/…` | 논문·학술 | ③ "논문" | 분류표에 없는 학술 사이트를 잡기 위한 키워드 |

### 7-4. 분류 안 됨

| 북마크 (제목 · 주소) | 결과 | 이유 |
|---|---|---|
| Google 계정 · `myaccount.google.com` | 분류 안 됨 | 분류하지 않는 사이트 (10-6) |
| 내 포트폴리오 · `myname.dev` | 분류 안 됨 | 자기 도메인이라 주소로 알 수 없음 |
| 팀 프로젝트 데모 · `example.vercel.app` | 분류 안 됨 | 배포된 사이트 |
| 개발 서버 · `localhost:3000` | 분류 안 됨 | |
| 꼭 가야 할 인기 맛집 · `example.com` | 분류 안 됨 | 띄어쓰기를 없애지 않으므로 "할인"에 걸리지 않음 |

---

## 8. 분류표에 사이트를 추가할 때

1. 사이트의 **형태**를 본다: 동영상·강의를 보는 곳인가, 한 사람의 글 공간인가, 모두의 게시판인가, 문서를 만드는 도구인가, 코드를 다루는 곳인가, 공고를 보는 곳인가, 물건을 사는 곳인가, AI와 대화하는 곳인가, 사람과 연락하는 곳인가 …
2. 3번의 "안 들어가는 것"과 경계 규칙에 걸리는지 확인한다.
3. 두 카테고리 사이에서 정하지 못하면 넣지 않는다. (원칙 4)
4. 주소는 `www.`를 뗀 호스트로 적는다. `.ac.kr` 주소는 넣지 않는다.
5. 새 항목이 기존 항목의 하위 주소거나 상위 주소면(예: `google.com` 계열) 더 긴 쪽이 이긴다는 것을 생각하고 넣는다. 포털 하위 주소인데 어느 카테고리에도 넣기 어려우면 `noCategorySites`에 넣어 검색·포털로 끌려가지 않게 한다.
6. 추가한 뒤 `node .github/scripts/check.mjs`(형태·중복), `node --test tests/*.test.mjs`(정답지), `node .github/scripts/check-sites.mjs`(주소가 실제로 있는지)를 돌린다. `check-sites.mjs`는 주소마다 DNS → 접속(404·410이면 없음, 401·403·405·429는 있음, 5xx·시간 초과는 확인 필요) → 본문의 "없는 페이지"·"도메인 판매" 문구와 최종 도메인을 보고 있음·없음·확인 필요를 가린다. '없음'은 빼고, '확인 필요'는 사람이 열어 보고 `docs/category-site-check.md`의 "처리" 칸에 남김·뺌과 이유를 적는다.
7. 같은 서비스가 새 주소로 옮기면 새 주소를 같은 카테고리에 더하고, 옛 주소가 아직 열리면 옛 북마크를 위해 남긴다.
8. 서비스가 끝난 주소는 넣지 않는다. 옛 북마크가 다른 카테고리로 가더라도 남기지 않는다(12/2 결정, 예: 네이버TV `tv.naver.com` → 검색·포털). 주소만 옮긴 서비스는 새 주소를 더하고, 옛 주소가 새 주소로 넘겨 주는 동안만 남긴다.
9. 추가·삭제한 뒤 `node .github/scripts/make-sites-sample.mjs`로 `tests/sample-sites.html`과 정답지를 다시 만든다.

---

## 9. 팀 확인이 필요한 것

이 문서에서 임시로 정한 내용이다. 번호는 정답지에서 "확신 없음" 사유로 다시 쓴다.

**10월 7일 결정:** 1~17번은 "이 문서의 제안"대로 진행한다. 18번과 19번은 "다른 선택지" 쪽으로 정했다. 실제 북마크로 재 본 뒤 바꿀 것이 생기면 이 표에서 다시 정한다.

**12월 2일 결정 (분류표 v3):** 카테고리를 큰 틀 19개로 넓히면서 4, 9, 11, 17번을 다시 정했다. "12/2 결정" 열이 비어 있으면 10월 7일 결정 그대로다. 20, 21번을 더했다.

| # | 내용 | 이 문서의 제안 | 다른 선택지 | 12/2 결정 |
|---|---|---|---|---|
| 1 | 학교의 정의에 "대학 생활에만 쓰는 서비스"를 넣을지 | 넣는다 (에브리타임을 담기 위해) | 정의는 그대로 두고 에브리타임만 예외로 적는다 | |
| 2 | 한국장학재단 | 학교 | 분류 안 됨 | |
| 3 | 대외활동·공모전 사이트 (캠퍼스픽, 위비티 등) | 취업 | 분류 안 됨 | |
| 4 | SNS (인스타그램, X, 페이스북, 스레드) | 분류 안 됨 | 커뮤니티 | **SNS·소통** 카테고리를 새로 만들어 넣는다. 메일·캘린더·메신저·화상 회의도 같은 카테고리 |
| 5 | `github.io` | 블로그·글 | 개발 / 분류표에서 뺌 | |
| 6 | 개발자 게시판 (OKKY) | 커뮤니티 | 개발 | |
| 7 | 링크드인 | 취업 | 분류 안 됨 | |
| 8 | 디자인 도구 (피그마, 캔바, 미리캔버스) | 문서·협업 | 분류 안 됨 | 그대로. 디자인 소스(눈누, 언스플래시 등)도 문서·협업 |
| 9 | 메신저·회의 (슬랙 / 디스코드, Zoom) | 슬랙은 문서·협업, 디스코드·Zoom은 분류 안 됨 | 모두 문서·협업 / 모두 분류 안 됨 | 슬랙은 **문서·협업 유지**, 디스코드·Zoom·Meet·Teams·잔디는 **SNS·소통** |
| 10 | 중고 거래, 온라인 서점 | 쇼핑 | 분류 안 됨 | |
| 11 | 예매·배달·여행 | 분류 안 됨 | 쇼핑 | 카테고리를 새로 만든다: 영화·공연·기차 예매는 **생활**, 배달은 **음식·맛집**, 숙소·항공은 **여행**. `ticket.yes24.com`은 생활(`yes24.com`은 쇼핑) |
| 12 | 틱톡, TED | 영상 | 틱톡은 분류 안 됨(SNS) | 그대로 (카테고리 이름만 동영상) |
| 13 | 주소 끝 규칙에 `.edu` 추가 | 추가한다 | `.ac.kr`만 둔다 | |
| 14 | 분류표 항목에 경로를 허용할지 | 호스트만 | 경로까지 허용 (예: 사이트 안의 채용 메뉴만 취업) | 그대로. 구글 지도(`google.com/maps`)가 검색·포털이 되는 한계가 있다 |
| 15 | 제목이 여러 카테고리 키워드에 맞을 때 | `categories.json`에 먼저 적힌 카테고리 | 키워드가 더 많이 맞은 카테고리 | |
| 16 | 키워드 오분류 ("수학과", "공고히", 나무위키의 "학과") | 그대로 두고 "확인 필요"로 알린다. 정답지로 비율을 잰다 | 키워드를 더 길게 바꾼다 ("학과" → "학과 홈페이지" 등) | |
| 17 | AI 도구, 논문 검색 | 분류 안 됨 (첫 측정에서 비율 확인) | 카테고리 추가 | **카테고리 추가**: AI 도구, 논문·학술. AI의 API 콘솔은 개발 |
| 18 | 제목 키워드를 볼 때 띄어쓰기 (10월 7일 검토에서 추가. **확정: 다른 선택지 쪽**) | 띄어쓰기를 구분하지 않는다 (처음 안) | 띄어쓰기를 그대로 두고, 필요한 표기("수강 신청")만 키워드에 추가한다. 띄어쓰기를 없애면 "꼭 가야 할 인기 맛집"이 "할인"에 걸려 쇼핑이 된다. 샘플 100개에서는 어느 쪽이든 결과가 같다 | |
| 19 | 제목 키워드를 보지 않을 사이트 목록 (10월 7일 검토에서 추가. **확정: 다른 선택지 쪽**, 10-6) | 두지 않는다. 6번의 사이트도 제목 키워드에 걸리면 분류된다 (처음 안) | 뉴스·위키 등 6번의 사이트를 분류표에 따로 두고 거기서 분류 안 됨으로 멈춘다. 샘플 100개 기준으로 틀린 4개 중 3개가 사라져 적용률 89%, 정확도 100%가 된다. 분류 단계가 바뀌므로 명세 F05-01과 N17을 먼저 고쳐야 한다 | 목록은 그대로 두되 내용이 바뀐다. 뉴스·위키·검색 결과는 뉴스·지식·검색·포털 카테고리로 옮기고, 목록에는 구글 사이트와 로그인·계정 페이지만 남긴다 |
| 20 | 카테고리의 크기 (12/2 추가) | — | — | **큰 틀 19개.** 영상과 온라인 강의를 **동영상**으로 합친다. 원칙 0 |
| 21 | 포털 최상위 주소 (`naver.com`, `google.com`) (12/2 추가) | 분류표에 넣지 않는다 (v2까지 2번 규칙) | — | **검색·포털**에 넣는다. 서비스별 주소가 더 길어 이긴다 (2번) |

---

## 10. 분류표 (`categories.json`으로 옮길 내용)

> 2026-10-07 추가, 2026-12-02 v3로 다시 씀. `extension/data/categories.json`은 이 10번과 같다(JSON에는 주석을 달 수 없으므로 비고는 이 문서에만 둔다).
> 대상은 한국 대학생이 자주 쓰는 사이트다. 비고의 **제안 #n**은 9번 표의 번호다. 팀이 다르게 정하면 그 줄을 다른 카테고리로 옮기거나 지운다.
> 주소는 2026-12-02에 `node .github/scripts/check-sites.mjs`로 실제로 있는지 확인했다. 결과와 뺀 주소·새로 더한 주소는 `docs/category-site-check.md`에 있다.

### 10-1. 카테고리 순서

이 순서가 파일에 적힌 순서다. 두 곳에서 동점 기준으로 쓰인다.

- 폴더 계획에서 북마크 개수가 같은 카테고리를 고를 때 (F05-07)
- 제목이 여러 카테고리의 키워드에 맞을 때 (5번, 제안 #15)

| 순서 | 카테고리 | 분류표 주소 수 | 주소 끝 | 제목 키워드 |
|---|---|---|---|---|
| 1 | 학교 | 4 | `.ac.kr`, `.edu` | 학사, 수강신청, 수강 신청, 장학, 학과, 강의계획서, 수업계획서, 졸업요건, 휴학, 복학, 등록금 |
| 2 | 동영상 | 63 | — | 강의, 강좌, 인강, 부트캠프 |
| 3 | 블로그·글 | 16 | — | — |
| 4 | 문서·협업 | 68 | — | — |
| 5 | 개발 | 93 | — | 코딩, 알고리즘, 프로그래밍, 깃허브, 디버깅 |
| 6 | 취업 | 50 | — | 채용, 인턴, 공고, 자소서, 면접, 자기소개서, 이력서, 입사지원, 공채, 취준, 대외활동, 공모전, 자격증, 토익, 토플 |
| 7 | 쇼핑 | 53 | — | 구매, 할인, 특가, 최저가, 장바구니, 핫딜 |
| 8 | 커뮤니티 | 31 | — | — |
| 9 | AI 도구 | 27 | — | — |
| 10 | 논문·학술 | 23 | — | 논문, 학술지 |
| 11 | SNS·소통 | 31 | — | — |
| 12 | 생활 | 38 | — | — |
| 13 | 취미·여가 | 74 | — | — |
| 14 | 뉴스·지식 | 72 | — | — |
| 15 | 금융 | 41 | — | — |
| 16 | 여행 | 34 | — | — |
| 17 | 음식·맛집 | 18 | — | — |
| 18 | 건강·운동 | 16 | — | — |
| 19 | 검색·포털 | 12 | — | — |

합계 764개 주소. 분류하지 않는 사이트(10-6) 4개는 따로다.

1~8번(학교 ~ 커뮤니티)은 v2의 순서를 그대로 두고 영상·온라인 강의 자리에 동영상을 넣었다. 순서를 바꾸면 v2로 만든 폴더 계획의 동점 결과가 함께 바뀌기 때문이다. 9번부터는 v3에서 새로 만든 카테고리다. 대학생 북마크에 자주 나올 것(AI 도구, 논문·학술, SNS·소통)을 앞에, 검색·포털을 맨 끝에 두었다. 검색·포털은 다른 카테고리에 맞지 않는 포털 주소가 모이는 곳이라, 폴더 계획 동점에서 가장 나중에 고르는 것이 맞다. 이 순서로 5번의 예 "인턴 대비 알고리즘 강의"(동영상·개발·취업에 모두 맞음)는 2번째인 **동영상**이 된다.

### 10-2. 사이트 분류표

주소는 `www.`를 뗀 **호스트**만 적는다. 적힌 주소와 같거나 그 하위 주소면 맞는다. 여러 줄이 맞으면 더 긴 주소가 이긴다 (2번). 카테고리마다 주소 목록(`categories.json`과 같은 순서)과, 비고가 있는 주소만 모은 표를 둔다.

#### 10-2-1. 학교 (4개)

`.ac.kr` 주소는 분류표에 넣지 않고 주소 끝 규칙(10-3)으로 잡는다. 여기에는 `.ac.kr`이 아닌 학교 관련 사이트만 둔다.

`everytime.kr` · `kosaf.go.kr` · `classroom.google.com` · `academyinfo.go.kr`

| 주소 | 비고 |
|---|---|
| `everytime.kr` | 게시판이지만 대학 생활 전용 (제안 #1) |
| `kosaf.go.kr` | 한국장학재단 (제안 #2) |
| `classroom.google.com` | 구글 클래스룸. `google.com`(검색·포털)보다 긴 주소 |

#### 10-2-2. 동영상 (63개)

`youtube.com` · `youtu.be` · `chzzk.naver.com` · `sooplive.co.kr` · `afreecatv.com` · `twitch.tv` · `netflix.com` · `tving.com` · `wavve.com` · `watcha.com` · `coupangplay.com` · `disneyplus.com` · `laftel.net` · `vimeo.com` · `ted.com` · `tiktok.com` · `serieson.naver.com` · `primevideo.com` · `tv.apple.com` · `dailymotion.com` · `bilibili.com` · `nicovideo.jp` · `kick.com` · `pandalive.co.kr` · `inflearn.com` · `udemy.com` · `class101.net` · `fastcampus.co.kr` · `coursera.org` · `edx.org` · `kmooc.kr` · `kocw.net` · `nomadcoders.co` · `opentutorials.org` · `codeit.kr` · `elice.io` · `spartacodingclub.kr` · `boostcourse.org` · `edwith.org` · `khanacademy.org` · `codecademy.com` · `udacity.com` · `hackers.com` · `hackers.co.kr` · `siwonschool.com` · `eduwill.net` · `yanadoo.co.kr` · `megastudy.net` · `taling.me` · `skillshare.com` · `domestika.org` · `coloso.co.kr` · `classu.co.kr` · `masterclass.com` · `datacamp.com` · `pluralsight.com` · `futurelearn.com` · `edu.goorm.io` · `codestates.com` · `zerobase.co.kr` · `pagoda21.com` · `sooplive.com` · `spartaclub.kr`

| 주소 | 비고 |
|---|---|
| `youtube.com` | YouTube Music·쇼츠·m.youtube.com 포함 |
| `coupangplay.com` | `coupang.com`(쇼핑)과 다른 주소 |
| `ted.com` | 제안 #12 |
| `tiktok.com` | 제안 #12 |
| `inflearn.com` | v2까지 온라인 강의. 이 아래 강의 플랫폼은 모두 v2의 온라인 강의 |
| `hackers.com` | 해커스 (토익·자격증·공무원 강의). 시험 접수는 취업 |
| `edu.goorm.io` | 구름 에듀. `goorm.io`(개발)보다 긴 주소 |
| `sooplive.com` | SOOP 새 주소. `sooplive.co.kr`, `afreecatv.com`은 옛 주소 |
| `spartaclub.kr` | 스파르타코딩클럽 새 주소 |

#### 10-2-3. 블로그·글 (16개)

`blog.naver.com` · `tistory.com` · `velog.io` · `brunch.co.kr` · `medium.com` · `github.io` · `postype.com` · `wordpress.com` · `blogspot.com` · `substack.com` · `tumblr.com` · `blogger.com` · `dev.to` · `hashnode.dev` · `ghost.io` · `contents.premium.naver.com`

| 주소 | 비고 |
|---|---|
| `blog.naver.com` | m.blog.naver.com 포함 |
| `tistory.com` | abc.tistory.com 같은 하위 주소 포함 |
| `github.io` | GitHub Pages. 제안 #5. github.com(개발)과 다른 주소 |
| `contents.premium.naver.com` | 네이버 프리미엄콘텐츠 |

#### 10-2-4. 문서·협업 (68개)

`docs.google.com` · `drive.google.com` · `forms.gle` · `keep.google.com` · `notion.so` · `notion.site` · `figma.com` · `canva.com` · `miricanvas.com` · `onedrive.live.com` · `sharepoint.com` · `mybox.naver.com` · `form.naver.com` · `dropbox.com` · `slack.com` · `trello.com` · `miro.com` · `padlet.com` · `evernote.com` · `overleaf.com` · `prezi.com` · `hancomdocs.com` · `onenote.com` · `atlassian.net` · `asana.com` · `monday.com` · `clickup.com` · `airtable.com` · `whimsical.com` · `lucid.app` · `diagrams.net` · `excalidraw.com` · `box.com` · `wetransfer.com` · `typeform.com` · `tally.so` · `surveymonkey.com` · `mentimeter.com` · `menti.com` · `slido.com` · `photopea.com` · `express.adobe.com` · `ilovepdf.com` · `smallpdf.com` · `behance.net` · `dribbble.com` · `notefolio.net` · `awwwards.com` · `mobbin.com` · `unsplash.com` · `pexels.com` · `pixabay.com` · `freepik.com` · `flaticon.com` · `iconscout.com` · `noonnu.cc` · `fonts.google.com` · `fonts.adobe.com` · `coolors.co` · `color.adobe.com` · `stock.adobe.com` · `shutterstock.com` · `envato.com` · `lottiefiles.com` · `notion.com` · `drawio.com` · `onenote.cloud.microsoft` · `magnific.com`

| 주소 | 비고 |
|---|---|
| `docs.google.com` | 구글 문서·스프레드시트·프레젠테이션·설문지 |
| `notion.site` | 노션 공개 페이지. 내용과 관계없이 문서·협업 |
| `figma.com` | 제안 #8 |
| `canva.com` | 제안 #8 |
| `miricanvas.com` | 제안 #8 |
| `sharepoint.com` | 학교·회사 원드라이브 |
| `slack.com` | 제안 #9 (12/2에도 유지) |
| `atlassian.net` | 지라·컨플루언스 작업 공간 |
| `noonnu.cc` | 눈누 (무료 한글 글꼴). 디자인 소스 (12/2 결정) |
| `fonts.google.com` | `google.com`(검색·포털)보다 긴 주소 |
| `notion.com` | 노션 새 주소. `notion.so`는 작업 공간 주소로 아직 쓰임 |
| `drawio.com` | draw.io. `diagrams.net`과 같은 서비스 |
| `onenote.cloud.microsoft` | OneNote 새 주소 |
| `magnific.com` | Freepik의 새 이름 (Magnific by Freepik) |

#### 10-2-5. 개발 (93개)

`github.com` · `gitlab.com` · `bitbucket.org` · `acmicpc.net` · `solved.ac` · `programmers.co.kr` · `leetcode.com` · `codeforces.com` · `atcoder.jp` · `hackerrank.com` · `swexpertacademy.com` · `stackoverflow.com` · `developer.mozilla.org` · `colab.research.google.com` · `kaggle.com` · `dacon.io` · `huggingface.co` · `npmjs.com` · `pypi.org` · `docs.python.org` · `developers.google.com` · `cloud.google.com` · `firebase.google.com` · `aws.amazon.com` · `learn.microsoft.com` · `developer.android.com` · `developer.apple.com` · `developers.kakao.com` · `developers.naver.com` · `hub.docker.com` · `replit.com` · `codesandbox.io` · `codepen.io` · `vercel.com` · `netlify.com` · `developer.chrome.com` · `web.dev` · `nodejs.org` · `react.dev` · `vuejs.org` · `nextjs.org` · `typescriptlang.org` · `kotlinlang.org` · `go.dev` · `rust-lang.org` · `cppreference.com` · `docs.oracle.com` · `spring.io` · `djangoproject.com` · `fastapi.tiangolo.com` · `pytorch.org` · `tensorflow.org` · `scikit-learn.org` · `numpy.org` · `pandas.pydata.org` · `matplotlib.org` · `jupyter.org` · `anaconda.com` · `git-scm.com` · `code.visualstudio.com` · `jetbrains.com` · `postman.com` · `swagger.io` · `regex101.com` · `stackblitz.com` · `jsfiddle.net` · `goorm.io` · `codetree.ai` · `jungol.co.kr` · `algospot.com` · `projecteuler.net` · `exercism.org` · `docker.com` · `kubernetes.io` · `azure.microsoft.com` · `portal.azure.com` · `ncloud.com` · `cloudflare.com` · `heroku.com` · `render.com` · `supabase.com` · `mongodb.com` · `postgresql.org` · `mysql.com` · `redis.io` · `unity.com` · `arduino.cc` · `streamlit.io` · `wandb.ai` · `platform.openai.com` · `console.anthropic.com` · `aistudio.google.com` · `platform.claude.com`

| 주소 | 비고 |
|---|---|
| `programmers.co.kr` | 강의·채용 메뉴 포함 사이트 전체 |
| `colab.research.google.com` | 구글 Colab |
| `aws.amazon.com` | `amazon.com`(쇼핑)보다 긴 주소라 이쪽이 이김 |
| `vercel.com` | 배포된 사이트(vercel.app)는 넣지 않음 |
| `netlify.com` | 배포된 사이트(netlify.app)는 넣지 않음 |
| `developer.chrome.com` | v2까지 정답지 61번이 틀리던 주소 |
| `goorm.io` | 구름. 구름 에듀(`edu.goorm.io`)는 동영상 |
| `platform.openai.com` | API 콘솔. 채팅(chatgpt.com)은 AI 도구 |
| `console.anthropic.com` | 새 주소 `platform.claude.com` |
| `aistudio.google.com` | API 콘솔 |

#### 10-2-6. 취업 (50개)

`saramin.co.kr` · `jobkorea.co.kr` · `linkareer.com` · `wanted.co.kr` · `jobplanet.co.kr` · `incruit.com` · `jasoseol.com` · `catch.co.kr` · `work24.go.kr` · `work.go.kr` · `campuspick.com` · `wevity.com` · `thinkcontest.com` · `allforyoung.com` · `albamon.com` · `alba.co.kr` · `linkedin.com` · `rocketpunch.com` · `kreditjob.com` · `jobda.im` · `indeed.com` · `glassdoor.com` · `career.rememberapp.co.kr` · `peoplenjob.com` · `zighang.com` · `job.alio.go.kr` · `gojobs.go.kr` · `detizen.com` · `contestkorea.com` · `all-con.co.kr` · `greenhouse.io` · `lever.co` · `q-net.or.kr` · `license.kpc.or.kr` · `dataq.or.kr` · `license.korcham.net` · `historyexam.go.kr` · `exam.ybmnet.co.kr` · `toeic.co.kr` · `opic.or.kr` · `teps.or.kr` · `ets.org` · `ielts.org` · `jlpt.or.kr` · `hsk.or.kr` · `goethe.de` · `delf-dalf.co.kr` · `1365.go.kr` · `vms.or.kr` · `opic.co.kr`

| 주소 | 비고 |
|---|---|
| `saramin.co.kr` | 점핏(jumpit.saramin.co.kr) 포함 |
| `work.go.kr` | 워크넷 (고용24 옛 주소) |
| `campuspick.com` | 제안 #3 |
| `wevity.com` | 제안 #3 |
| `linkedin.com` | 제안 #7 |
| `q-net.or.kr` | 자격증 접수 (12/2 결정) |
| `exam.ybmnet.co.kr` | YBM 토익 접수 (12/2 결정) |
| `1365.go.kr` | 자원봉사 (12/2 결정) |
| `vms.or.kr` | 사회복지자원봉사 (12/2 결정) |

#### 10-2-7. 쇼핑 (53개)

`coupang.com` · `11st.co.kr` · `gmarket.co.kr` · `auction.co.kr` · `ssg.com` · `lotteon.com` · `gsshop.com` · `kurly.com` · `musinsa.com` · `29cm.co.kr` · `wconcept.co.kr` · `zigzag.kr` · `a-bly.com` · `oliveyoung.co.kr` · `shopping.naver.com` · `smartstore.naver.com` · `brand.naver.com` · `danawa.com` · `daangn.com` · `bunjang.co.kr` · `joongna.com` · `aliexpress.com` · `temu.com` · `amazon.com` · `ebay.com` · `iherb.com` · `kyobobook.co.kr` · `yes24.com` · `aladin.co.kr` · `hmall.com` · `cjonstyle.com` · `lotteimall.com` · `homeplus.co.kr` · `costco.co.kr` · `daisomall.co.kr` · `ikea.com` · `10x10.co.kr` · `idus.com` · `brandi.co.kr` · `ssfshop.com` · `lfmall.co.kr` · `thehandsome.com` · `uniqlo.com` · `zara.com` · `hm.com` · `nike.com` · `adidas.co.kr` · `gift.kakao.com` · `store.kakao.com` · `enuri.com` · `shein.com` · `taobao.com` · `amazon.co.jp`

| 주소 | 비고 |
|---|---|
| `coupang.com` | coupangplay.com(동영상)·coupangeats.com(음식·맛집)과 다른 주소 |
| `daangn.com` | 제안 #10 |
| `bunjang.co.kr` | 제안 #10 |
| `joongna.com` | 제안 #10 |
| `amazon.com` | aws.amazon.com은 개발 |
| `yes24.com` | 제안 #10. ticket.yes24.com은 생활 |

#### 10-2-8. 커뮤니티 (31개)

`cafe.naver.com` · `cafe.daum.net` · `dcinside.com` · `reddit.com` · `fmkorea.com` · `theqoo.net` · `clien.net` · `ruliweb.com` · `inven.co.kr` · `ppomppu.co.kr` · `teamblind.com` · `okky.kr` · `instiz.net` · `pann.nate.com` · `todayhumor.co.kr` · `arca.live` · `mlbpark.donga.com` · `bobaedream.co.kr` · `82cook.com` · `damoang.net` · `slrclub.com` · `ygosu.com` · `etoland.co.kr` · `dvdprime.com` · `humoruniv.com` · `dogdrip.net` · `quasarzone.com` · `coolenjoy.net` · `meeco.kr` · `orbi.kr` · `band.us`

| 주소 | 비고 |
|---|---|
| `inven.co.kr` | 게임 게시판 (12/2 결정) |
| `okky.kr` | 제안 #6 |
| `band.us` | 네이버 밴드 |

#### 10-2-9. AI 도구 (27개)

`chatgpt.com` · `chat.openai.com` · `sora.com` · `claude.ai` · `gemini.google.com` · `notebooklm.google.com` · `copilot.microsoft.com` · `perplexity.ai` · `wrtn.ai` · `liner.com` · `lilys.ai` · `chat.deepseek.com` · `grok.com` · `chat.mistral.ai` · `chat.qwen.ai` · `poe.com` · `character.ai` · `genspark.ai` · `chatpdf.com` · `quillbot.com` · `midjourney.com` · `runwayml.com` · `suno.com` · `notebook.google.com` · `copilot.com` · `runway.com` · `readray.ai`

| 주소 | 비고 |
|---|---|
| `chatgpt.com` | 제안 #17의 12/2 결정 |
| `gemini.google.com` | `google.com`(검색·포털)보다 긴 주소 |
| `notebook.google.com` | NotebookLM 새 주소 |

#### 10-2-10. 논문·학술 (23개)

`riss.kr` · `dbpia.co.kr` · `kci.go.kr` · `kiss.kstudy.com` · `earticle.net` · `scienceon.kisti.re.kr` · `koreascience.kr` · `scholar.google.com` · `scholar.google.co.kr` · `semanticscholar.org` · `arxiv.org` · `researchgate.net` · `sciencedirect.com` · `ieeexplore.ieee.org` · `dl.acm.org` · `link.springer.com` · `onlinelibrary.wiley.com` · `tandfonline.com` · `mdpi.com` · `nature.com` · `pubmed.ncbi.nlm.nih.gov` · `jstor.org` · `ssrn.com`

| 주소 | 비고 |
|---|---|
| `riss.kr` | 제안 #17의 12/2 결정 |
| `scholar.google.com` | 구글 학술검색 |

#### 10-2-11. SNS·소통 (31개)

`instagram.com` · `x.com` · `twitter.com` · `facebook.com` · `threads.net` · `threads.com` · `pinterest.com` · `pinterest.co.kr` · `bsky.app` · `weibo.com` · `story.kakao.com` · `mail.google.com` · `calendar.google.com` · `mail.naver.com` · `calendar.naver.com` · `mail.daum.net` · `outlook.live.com` · `outlook.office.com` · `outlook.office365.com` · `mail.yahoo.com` · `proton.me` · `discord.com` · `zoom.us` · `meet.google.com` · `teams.microsoft.com` · `teams.live.com` · `jandi.com` · `web.whatsapp.com` · `web.telegram.org` · `outlook.cloud.microsoft` · `zoom.com`

| 주소 | 비고 |
|---|---|
| `instagram.com` | 제안 #4의 12/2 결정 |
| `mail.google.com` | Gmail |
| `discord.com` | 제안 #9의 12/2 결정 |
| `zoom.us` | 회의 주소 zoom.us/j/… |
| `outlook.cloud.microsoft` | Outlook 새 주소 |

#### 10-2-12. 생활 (38개)

`map.naver.com` · `map.kakao.com` · `maps.google.com` · `map.daum.net` · `letskorail.com` · `korail.com` · `etk.srail.kr` · `srail.or.kr` · `kobus.co.kr` · `bustago.or.kr` · `cgv.co.kr` · `megabox.co.kr` · `lottecinema.co.kr` · `ticketlink.co.kr` · `tickets.interpark.com` · `ticket.yes24.com` · `weather.naver.com` · `kma.go.kr` · `ticket.melon.com` · `gov.kr` · `hometax.go.kr` · `wetax.go.kr` · `mma.go.kr` · `iros.go.kr` · `bokjiro.go.kr` · `youthcenter.go.kr` · `zigbang.com` · `dabangapp.com` · `land.naver.com` · `hogangnono.com` · `r114.com` · `myhome.go.kr` · `applyhome.co.kr` · `lh.or.kr` · `i-sh.co.kr` · `kbland.kr` · `rtms.molit.go.kr` · `weather.go.kr`

| 주소 | 비고 |
|---|---|
| `maps.google.com` | 옛 주소. 지금 주소 google.com/maps는 검색·포털 (알려진 한계) |
| `tickets.interpark.com` | 인터파크 티켓 (12/2 결정) |
| `ticket.yes24.com` | `yes24.com`(쇼핑)보다 긴 주소 |
| `ticket.melon.com` | `melon.com`(취미·여가)보다 긴 주소 |
| `gov.kr` | 정부24 |
| `applyhome.co.kr` | 청약홈 (12/2 결정) |
| `lh.or.kr` | LH (12/2 결정) |
| `weather.go.kr` | 기상청 날씨누리 |

#### 10-2-13. 취미·여가 (74개)

`comic.naver.com` · `webtoon.kakao.com` · `page.kakao.com` · `series.naver.com` · `novel.naver.com` · `ridibooks.com` · `lezhin.com` · `toptoon.com` · `bomtoon.com` · `kakaopage.com` · `munpia.com` · `joara.com` · `novelpia.com` · `webtoons.com` · `tapas.io` · `mangaplus.shueisha.co.jp` · `melon.com` · `genie.co.kr` · `vibe.naver.com` · `music-flo.com` · `bugs.co.kr` · `spotify.com` · `music.apple.com` · `soundcloud.com` · `podbbang.com` · `audioclip.naver.com` · `bandcamp.com` · `last.fm` · `steampowered.com` · `steamcommunity.com` · `epicgames.com` · `battle.net` · `blizzard.com` · `nexon.com` · `leagueoflegends.com` · `op.gg` · `fow.kr` · `onstove.com` · `plaync.com` · `ncsoft.com` · `netmarble.com` · `pubg.com` · `playstation.com` · `nintendo.com` · `nintendo.co.kr` · `xbox.com` · `roblox.com` · `minecraft.net` · `itch.io` · `riotgames.com` · `dak.gg` · `sports.naver.com` · `sports.news.naver.com` · `sports.daum.net` · `koreabaseball.com` · `kleague.com` · `kbl.or.kr` · `kovo.co.kr` · `espn.com` · `livescore.com` · `sofascore.com` · `flashscore.co.kr` · `fotmob.com` · `premierleague.com` · `nba.com` · `mlb.com` · `fifa.com` · `kfa.or.kr` · `sports.chosun.com` · `sportsseoul.com` · `osen.co.kr` · `fow.lol` · `nc.com` · `sportschosun.com`

| 주소 | 비고 |
|---|---|
| `comic.naver.com` | 네이버 웹툰 |
| `sports.news.naver.com` | `news.naver.com`(뉴스·지식)보다 긴 주소 (12/2 결정) |
| `fow.lol` | fow.kr 새 주소 |
| `nc.com` | NC 새 주소 (plaync.com·ncsoft.com) |

#### 10-2-14. 뉴스·지식 (72개)

`news.naver.com` · `news.daum.net` · `v.daum.net` · `news.google.com` · `yna.co.kr` · `chosun.com` · `joongang.co.kr` · `donga.com` · `hani.co.kr` · `khan.co.kr` · `hankyung.com` · `mk.co.kr` · `ytn.co.kr` · `news.kbs.co.kr` · `news.sbs.co.kr` · `imnews.imbc.com` · `zdnet.co.kr` · `etnews.com` · `bbc.com` · `nytimes.com` · `media.naver.com` · `newsis.com` · `news1.kr` · `sedaily.com` · `edaily.co.kr` · `mt.co.kr` · `hankookilbo.com` · `seoul.co.kr` · `kmib.co.kr` · `nocutnews.co.kr` · `ohmynews.com` · `pressian.com` · `jtbc.co.kr` · `mbn.co.kr` · `bloter.net` · `byline.network` · `venturesquare.net` · `platum.kr` · `cnn.com` · `reuters.com` · `theguardian.com` · `apnews.com` · `wsj.com` · `bloomberg.com` · `techcrunch.com` · `theverge.com` · `namu.wiki` · `wikipedia.org` · `kin.naver.com` · `terms.naver.com` · `britannica.com` · `doopedia.co.kr` · `fandom.com` · `wikiwand.com` · `quora.com` · `wikihow.com` · `papago.naver.com` · `translate.google.com` · `translate.google.co.kr` · `deepl.com` · `dict.naver.com` · `dic.daum.net` · `wiktionary.org` · `stdict.korean.go.kr` · `opendict.korean.go.kr` · `dictionary.cambridge.org` · `merriam-webster.com` · `oxfordlearnersdictionaries.com` · `thesaurus.com` · `urbandictionary.com` · `glosbe.com` · `kdict.korean.go.kr`

| 주소 | 비고 |
|---|---|
| `news.naver.com` | n.news.naver.com, m.news.naver.com 포함. v11~v2는 분류하지 않는 사이트 |
| `v.daum.net` | 다음 뉴스 기사 주소. 첫 화면이 없어 주소 확인은 기사 주소로 한다 |
| `namu.wiki` | v11~v2는 분류하지 않는 사이트 |
| `wikipedia.org` | ko.wikipedia.org 포함 |
| `kin.naver.com` | 지식iN (12/2 결정) |
| `papago.naver.com` | 파파고 (12/2 결정) |
| `dict.naver.com` | 네이버 사전 (12/2 결정) |
| `kdict.korean.go.kr` | 표준국어대사전 새 주소 |

#### 10-2-15. 금융 (41개)

`toss.im` · `kakaobank.com` · `kbstar.com` · `shinhan.com` · `wooribank.com` · `kebhana.com` · `ibk.co.kr` · `banking.nonghyup.com` · `busanbank.co.kr` · `samsungcard.com` · `hyundaicard.com` · `shinhancard.com` · `kbcard.com` · `lottecard.co.kr` · `bccard.com` · `upbit.com` · `bithumb.com` · `finance.naver.com` · `kiwoom.com` · `miraeasset.com` · `samsungpop.com` · `banksalad.com` · `allcredit.co.kr` · `kakaopay.com` · `pay.naver.com` · `payco.com` · `truefriend.com` · `nhqv.com` · `kbsec.com` · `shinhansec.com` · `tossbank.com` · `tossinvest.com` · `coinone.co.kr` · `korbit.co.kr` · `investing.com` · `tradingview.com` · `coinmarketcap.com` · `fss.or.kr` · `kbanknow.com` · `stock.naver.com` · `nhsec.com`

| 주소 | 비고 |
|---|---|
| `toss.im` | 토스 |
| `finance.naver.com` | 새 주소 stock.naver.com(Npay 증권) |
| `korbit.co.kr` | 디지털엑스(digitalx.miraeasset.com)로 이동 |
| `kbanknow.com` | 케이뱅크 (kbank.com은 다른 회사라 뺌) |

#### 10-2-16. 여행 (34개)

`airport.kr` · `yanolja.com` · `yeogi.com` · `airbnb.com` · `airbnb.co.kr` · `booking.com` · `agoda.com` · `skyscanner.co.kr` · `skyscanner.net` · `trip.com` · `myrealtrip.com` · `kayak.co.kr` · `koreanair.com` · `flyasiana.com` · `jejuair.net` · `twayair.com` · `jinair.com` · `airbusan.com` · `klook.com` · `kkday.com` · `triple.guide` · `tripadvisor.com` · `tripadvisor.co.kr` · `hotels.com` · `expedia.com` · `expedia.co.kr` · `hanatour.com` · `modetour.com` · `ybtour.co.kr` · `travel.interpark.com` · `visitkorea.or.kr` · `0404.go.kr` · `flightradar24.com` · `trinityairways.com`

| 주소 | 비고 |
|---|---|
| `yeogi.com` | 여기어때 (옛 goodchoice.kr은 열리지 않아 뺌) |
| `airbnb.co.kr` | airbnb.com의 한국 주소 |
| `travel.interpark.com` | 인터파크 투어 (12/2 결정) |
| `trinityairways.com` | 티웨이항공 새 이름 |

#### 10-2-17. 음식·맛집 (18개)

`baemin.com` · `coupangeats.com` · `yogiyo.co.kr` · `catchtable.co.kr` · `diningcode.com` · `ddangyo.com` · `siksinhot.com` · `10000recipe.com` · `wtable.co.kr` · `starbucks.co.kr` · `dominos.co.kr` · `pizzahut.co.kr` · `baskinrobbins.co.kr` · `bbq.co.kr` · `kyochon.com` · `tablemanager.io` · `poing.co.kr` · `poing.io`

| 주소 | 비고 |
|---|---|
| `coupangeats.com` | 점 단위 비교라 coupang.com에 맞지 않음 |

#### 10-2-18. 건강·운동 (16개)

`nhis.or.kr` · `goodoc.co.kr` · `ddocdoc.com` · `hidoc.co.kr` · `health.kr` · `kdca.go.kr` · `amc.seoul.kr` · `snuh.org` · `severance.healthcare` · `samsunghospital.com` · `hira.or.kr` · `e-gen.or.kr` · `strava.com` · `connect.garmin.com` · `sportsafety.or.kr` · `nfa.kspo.or.kr`

| 주소 | 비고 |
|---|---|
| `nfa.kspo.or.kr` | 국민체력100 |

#### 10-2-19. 검색·포털 (12개)

`naver.com` · `daum.net` · `google.com` · `google.co.kr` · `nate.com` · `zum.com` · `yahoo.com` · `bing.com` · `duckduckgo.com` · `ecosia.org` · `baidu.com` · `yandex.com`

| 주소 | 비고 |
|---|---|
| `naver.com` | 12/2 결정 #21. 서비스별 주소가 더 길어 이김. search.naver.com 포함 |
| `daum.net` | search.daum.net 포함 |
| `google.com` | 12/2 결정 #21. google.com/search·google.com/maps 포함 |

### 10-3. 주소 끝 규칙과 제목 키워드

4번, 5번과 같은 내용이다. 분류표에 맞지 않은 북마크에만 차례로 적용한다.

| 단계 | 값 | 카테고리 | 비고 |
|---|---|---|---|
| ② 주소 끝 | `.ac.kr` | 학교 | 계획서 2-6 |
| ② 주소 끝 | `.edu` | 학교 | 제안 #13 |
| ③ 제목 키워드 | 학사, 수강신청, 수강 신청, 장학, 학과, 강의계획서, 수업계획서, 졸업요건, 휴학, 복학, 등록금 | 학교 | 맞으면 "확인 필요" (F06-05) |
| ③ 제목 키워드 | 강의, 강좌, 인강, 부트캠프 | 동영상 | 맞으면 "확인 필요" (F06-05) |
| ③ 제목 키워드 | 코딩, 알고리즘, 프로그래밍, 깃허브, 디버깅 | 개발 | 맞으면 "확인 필요" (F06-05) |
| ③ 제목 키워드 | 채용, 인턴, 공고, 자소서, 면접, 자기소개서, 이력서, 입사지원, 공채, 취준, 대외활동, 공모전, 자격증, 토익, 토플 | 취업 | 맞으면 "확인 필요" (F06-05) |
| ③ 제목 키워드 | 구매, 할인, 특가, 최저가, 장바구니, 핫딜 | 쇼핑 | 맞으면 "확인 필요" (F06-05) |
| ③ 제목 키워드 | 논문, 학술지 | 논문·학술 | 맞으면 "확인 필요" (F06-05) |

키워드가 없는 카테고리는 5번에 있다. 영문 키워드는 아직 넣지 않았다.

### 10-4. 일부러 넣지 않은 사이트

대학생이 자주 쓰지만 원칙 4(애매하면 넣지 않는다)나 주소 비교 방법 때문에 뺀 것이다. 넣자는 의견이 나오면 이 표에서 옮긴다. 서비스가 끝나거나 주소가 없어서 뺀 것은 `docs/category-site-check.md`에 있다.

| 사이트 | 주소 | 넣지 않은 이유 |
|---|---|---|
| 오늘의집 | `ohou.se` | 쇼핑과 커뮤니티(집들이 글)가 섞여 있다 |
| 인터파크 | `interpark.com` | 쇼핑·공연 예매·여행이 섞여 있다. 티켓(`tickets.interpark.com`, 생활)과 투어(`travel.interpark.com`, 여행)만 넣었다 |
| 마이크로소프트 오피스 웹 | `office.com` | 넣으면 하위 주소인 `outlook.office.com`(SNS·소통)보다 짧아 문제는 없지만, `office.com` 자체가 여러 앱의 입구라 정하기 어렵다. 원드라이브·셰어포인트·원노트만 넣었다 |
| 카카오 | `kakao.com` | 회사 소개 사이트다. 카카오는 서비스별 주소(`map.kakao.com`, `webtoon.kakao.com`, `gift.kakao.com` …)만 넣었다 |
| W3Schools, GeeksforGeeks | `w3schools.com`, `geeksforgeeks.org` | 강의인지, 개발 문서인지, 글 모음인지 정하기 어렵다 |
| 배포된 개인 사이트 | `vercel.app`, `netlify.app`, `web.app` | 남이 만든 사이트라 종류를 알 수 없다 |
| 채용 솔루션의 회사별 페이지 | `*.career.greetinghr.com`, `*.ninehire.site` | 첫 화면이 404라 주소 확인에서 '없음'이 나와 뺐다. 회사 채용 페이지는 제목 키워드로 잡는다 |

### 10-5. `categories.json`으로 옮길 때

형식은 N17 `classify(bookmark, categories)`와 F05-01 ~ F05-03에 맞춘 것이다.

```json
{
  "categories": [
    {
      "name": "학교",
      "sites": ["everytime.kr", "kosaf.go.kr", "classroom.google.com", "academyinfo.go.kr"],
      "suffixes": [".ac.kr", ".edu"],
      "keywords": ["학사", "수강신청", "…"]
    },
    {
      "name": "동영상",
      "aliases": ["영상", "온라인 강의"],
      "sites": ["youtube.com", "youtu.be", "…"],
      "suffixes": [],
      "keywords": ["강의", "강좌", "인강", "부트캠프"]
    }
  ],
  "noCategorySites": ["sites.google.com", "accounts.google.com", "nid.naver.com", "myaccount.google.com"]
}
```

- `categories` 배열의 순서 = 10-1의 순서. 이 배열 순서가 동점 기준이다.
- `name`은 폴더 이름으로도 쓰이므로 10-1의 표기(가운뎃점 `·` 포함)를 그대로 쓴다.
- `aliases`는 선택 항목. 카테고리 이름이 바뀌었을 때 옛 이름. 새 북마크 추천 폴더(N24)와 새 폴더 제안(N37)이 같은 카테고리의 폴더로 본다. 분류 결과(classify)에는 쓰지 않는다. 지금은 동영상에만 있다(`["영상", "온라인 강의"]`, v3). 없는 카테고리에는 빈 배열도 넣지 않는다. 이름 순서는 `name` → `aliases` 순서로 찾는다. 빈 이름·중복, 카테고리 이름과 같은 alias, 두 카테고리에 같은 alias는 `check.mjs`가 막는다.
- 한 주소는 한 카테고리에만 넣는다. 같은 주소가 두 번 나오면 안 된다 (`check.mjs`가 막는다).
- 하위 주소 비교는 **점(.) 단위**로 한다. 호스트가 항목과 같거나 `"." + 항목`으로 끝날 때만 맞는다. 글자 끝만 비교하면 `coupangeats.com`이 `coupang.com`에 맞아 버린다. 주소 끝 규칙도 같다.
- `noCategorySites`는 10-6의 "분류하지 않는 사이트"다. ①에서 분류표 항목과 함께 비교해, 가장 긴 주소로 맞은 것이 이 목록이면 `{ category: null }`을 돌려주고 멈춘다 (v11).
- 제목 키워드는 제목을 그대로 두고 비교한다. 띄어쓰기를 없애지 않는다 (v11).
- N17이 돌려주는 `rule`에는 맞은 값(주소, 주소 끝, 키워드)을 그대로 넣는다. `step`이 `keyword`면 `needsCheck: true`.

**확인한 것** (2026-12-02): 7번 예시와 아래 북마크를 이 표로 분류해 보면 모두 문서에 적힌 결과와 같다.

| 북마크 (제목 · 주소) | 결과 | 맞은 규칙 |
|---|---|---|
| NAVER · `naver.com/` | 검색·포털 | ① naver.com |
| 바로링크 - 네이버 검색 · `search.naver.com/search.naver?query=x` | 검색·포털 | ① naver.com |
| 바로링크 - Google 검색 · `google.com/search?q=x` | 검색·포털 | ① google.com |
| 맛집 기록 : 네이버 블로그 · `blog.naver.com/a/1` | 블로그·글 | ① blog.naver.com |
| 컴공 모임 : 네이버 카페 · `cafe.naver.com/a` | 커뮤니티 | ① cafe.naver.com |
| 네이버 지도 · `map.naver.com/` | 생활 | ① map.naver.com |
| 네이버 웹툰 · `comic.naver.com/webtoon` | 취미·여가 | ① comic.naver.com |
| 항공사 특가 경쟁 과열 - 네이버 뉴스 · `n.news.naver.com/article/001/1` | 뉴스·지식 | ① news.naver.com |
| 손흥민 골 - 네이버 스포츠 · `sports.news.naver.com/news?oid=1` | 취미·여가 | ① sports.news.naver.com |
| 회의록 - Google Docs · `docs.google.com/document/d/x` | 문서·협업 | ① docs.google.com |
| 실습 - Colab · `colab.research.google.com/drive/x` | 개발 | ① colab.research.google.com |
| 동아리 - Google Sites · `sites.google.com/view/x` | 분류 안 됨 | ① 분류하지 않는 사이트: sites.google.com |
| YouTube · `youtube.com/watch?v=x` | 동영상 | ① youtube.com |
| 인프런 · `inflearn.com/course/x` | 동영상 | ① inflearn.com |
| K-MOOC · `kmooc.kr/` | 동영상 | ① kmooc.kr |
| 온라인 강의실 · `lms.example.ac.kr/` | 학교 | ② .ac.kr |
| 뮤지컬 예매 - YES24 티켓 · `ticket.yes24.com/` | 생활 | ① ticket.yes24.com |
| YES24 · `yes24.com/` | 쇼핑 | ① yes24.com |
| 대한항공 · `koreanair.com/` | 여행 | ① koreanair.com |
| 토스 · `toss.im/` | 금융 | ① toss.im |
| 배달의민족 · `baemin.com/` | 음식·맛집 | ① baemin.com |
| 똑닥 · `ddocdoc.com/` | 건강·운동 | ① ddocdoc.com |
| Q-Net · `q-net.or.kr/` | 취업 | ① q-net.or.kr |
| 눈누 · `noonnu.cc/` | 문서·협업 | ① noonnu.cc |
| 토익 인강 무료 · `example.com/` | 동영상 | ③ 인강 (확인 필요) |
| AWS 콘솔 · `console.aws.amazon.com/` | 개발 | ① aws.amazon.com |
| 쿠팡이츠 · `coupangeats.com/` | 음식·맛집 | ① coupangeats.com |
| 점핏 · `jumpit.saramin.co.kr/` | 취업 | ① saramin.co.kr |
| Outlook 메일 · `outlook.office.com/mail` | SNS·소통 | ① outlook.office.com |
| 인턴 대비 알고리즘 강의 · `example.com/` | 동영상 | ③ 강의 (확인 필요) |
| 수강 신청 안내 · `example.com/` | 학교 | ③ 수강 신청 (확인 필요) |
| 꼭 가야 할 인기 맛집 · `example.com/` | 분류 안 됨 | 없음 |
| 2학기 강의계획서 · `example.com/` | 학교 | ③ 강의계획서 (확인 필요) |

### 10-6. 분류하지 않는 사이트 (v11 추가, v3에서 내용 바꿈, `noCategorySites`)

주소가 아래에 맞으면 주소 끝 규칙과 제목 키워드를 보지 않고 분류 안 됨으로 정한다 (2번). v3부터는 검색·포털(`naver.com`, `google.com`)의 하위 주소인데 용도가 제각각이라 검색·포털로 보내면 안 되는 것만 넣는다.

| 주소 | 사이트 | 넣은 이유 |
|---|---|---|
| `sites.google.com` | 구글 사이트 | 만든 사람마다 용도가 다르다(학과 홈페이지, 포트폴리오, 동아리). 넣지 않으면 `google.com`에 맞아 검색·포털이 된다 |
| `accounts.google.com` | 구글 로그인 | 로그인 화면은 어느 서비스로 들어가는 길인지 알 수 없다 |
| `nid.naver.com` | 네이버 로그인 | 같은 이유. 넣지 않으면 `naver.com`에 맞아 검색·포털이 된다 |
| `myaccount.google.com` | 구글 계정 관리 | 계정 설정 페이지다 |

- v11~v2에서 이 목록에 있던 9개(`news.naver.com`, `news.daum.net`, `v.daum.net`, `news.google.com`, `namu.wiki`, `wikipedia.org`, `kin.naver.com`, `search.naver.com`, `search.daum.net`)는 v3에서 뉴스·지식으로 옮기거나(앞의 7개), 검색·포털의 `naver.com`·`daum.net`에 맡겼다(검색 결과 2개). 분류표 항목도 제목 키워드를 보지 않으므로, 정답지 22·29·37번처럼 제목에 키워드가 우연히 들어간 뉴스·위키가 잘못 분류되지 않는 것은 그대로다.
- 분류표의 사이트보다 더 긴 주소를 넣으면 그 부분만 분류 안 됨으로 뺄 수 있다.
