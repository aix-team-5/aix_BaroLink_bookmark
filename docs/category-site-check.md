# 분류표 주소 확인 결과

> `extension/data/categories.json`의 주소(`sites` + `noCategorySites`)가 실제로 있는지 `node .github/scripts/check-sites.mjs`로 확인한 결과다.
> 판정: DNS → 접속(https://호스트/ → https://www.호스트/ → http://호스트/) → 본문 문구·최종 도메인 순서. 자세한 기준은 스크립트 맨 위와 `docs/category-definitions.md` 8번.
> '있음'은 개수만 적는다. '확인 필요'는 사람이 `curl -sIL`과 본문을 다시 보고 "처리" 칸에 남김·뺌과 이유를 적는다.

확인한 날짜: 2026-12-02

| 결과 | 개수 |
|---|---|
| 있음 | 694 |
| 없음 | 0 |
| 확인 필요 | 76 |
| 합계 | 770 |

| 결과 | 카테고리 | 주소 | 상태코드·최종 주소·걸린 문구 | 처리 |
|---|---|---|---|---|
| 확인 필요 | 학교 | `classroom.google.com` | 200 → https://accounts.google.com/v3/signin/identifier · 다른 도메인 | 남김: 로그인 화면으로 이동. 로그인하면 서비스가 열린다 |
| 확인 필요 | 동영상 | `youtu.be` | 200 → https://www.youtube.com/ · 다른 도메인 | 남김: 유튜브 짧은 주소. 영상 주소는 youtube.com으로 열린다 |
| 확인 필요 | 동영상 | `sooplive.co.kr` | 200 → https://www.sooplive.com/ · 다른 도메인 | 남김: 같은 서비스(SOOP)가 sooplive.com으로 옮김. 새 주소를 동영상에 더함 |
| 확인 필요 | 동영상 | `afreecatv.com` | 200 → https://www.sooplive.com/ · 다른 도메인 | 남김: SOOP의 옛 주소. 새 주소 sooplive.com을 동영상에 더함 |
| 확인 필요 | 동영상 | `serieson.naver.com` | 200 → https://nid.naver.com/nidlogin.login · 다른 도메인 | 남김: 로그인 화면으로 이동. 로그인하면 서비스가 열린다 |
| 확인 필요 | 동영상 | `spartacodingclub.kr` | 200 → https://spartaclub.kr/ · 다른 도메인 | 남김: 스파르타코딩클럽이 spartaclub.kr로 옮김. 새 주소를 동영상에 더함 |
| 확인 필요 | 블로그·글 | `brunch.co.kr` | https://brunch.co.kr/ 연결 실패(Error) / https://www.brunch.co.kr/ 연결 실패(Error) / http://brunch.co.kr/ 연결 실패(Error) | 남김: 로그인 주소로 계속 넘겨 Node가 끊김. curl로 열림(카카오 브런치 운영 중) |
| 확인 필요 | 블로그·글 | `github.io` | 200 → https://pages.github.com/ · 다른 도메인 | 남김: 첫 화면만 서비스 소개로 이동. 실제 글·작업 공간은 하위 주소에 있다 |
| 확인 필요 | 블로그·글 | `blogspot.com` | 200 → https://www.blogger.com/about/ · 다른 도메인 | 남김: 첫 화면만 서비스 소개로 이동. 실제 글·작업 공간은 하위 주소에 있다 |
| 확인 필요 | 블로그·글 | `hashnode.dev` | 200 → https://hashnode.com/ · 다른 도메인 | 남김: 첫 화면만 서비스 소개로 이동. 실제 글·작업 공간은 하위 주소에 있다 |
| 확인 필요 | 블로그·글 | `ghost.io` | 200 → https://ghost.org/ · 다른 도메인 | 남김: 첫 화면만 서비스 소개로 이동. 실제 글·작업 공간은 하위 주소에 있다 |
| 확인 필요 | 문서·협업 | `docs.google.com` | 200 → https://accounts.google.com/v3/signin/identifier · 다른 도메인 | 남김: 로그인 화면으로 이동. 로그인하면 서비스가 열린다 |
| 확인 필요 | 문서·협업 | `drive.google.com` | 200 → https://accounts.google.com/v3/signin/identifier · 다른 도메인 | 남김: 로그인 화면으로 이동. 로그인하면 서비스가 열린다 |
| 확인 필요 | 문서·협업 | `keep.google.com` | 200 → https://accounts.google.com/v3/signin/identifier · 다른 도메인 | 남김: 로그인 화면으로 이동. 로그인하면 서비스가 열린다 |
| 확인 필요 | 문서·협업 | `notion.so` | 200 → https://www.notion.com/ · 다른 도메인 | 남김: 노션이 notion.com으로 옮김. 작업 공간 주소로 아직 쓰임. 새 주소를 문서·협업에 더함 |
| 확인 필요 | 문서·협업 | `notion.site` | 200 → https://www.notion.com/ · 다른 도메인 | 남김: 공개 페이지는 하위 주소(이름.notion.site)로 열린다 |
| 확인 필요 | 문서·협업 | `onedrive.live.com` | 200 → https://www.microsoft.com/ko-kr/microsoft-365/onedrive/online-cloud-storage · 다른 도메인 | 남김: 로그인 안 한 첫 화면만 마이크로소프트 소개로 이동 |
| 확인 필요 | 문서·협업 | `sharepoint.com` | 200 → https://www.microsoft.com/ko-kr/microsoft-365/sharepoint/collaboration · 다른 도메인 | 남김: 로그인 안 한 첫 화면만 마이크로소프트 소개로 이동. 학교·회사 주소는 하위 주소 |
| 확인 필요 | 문서·협업 | `onenote.com` | 200 → https://onenote.cloud.microsoft/ko-kr/ · 다른 도메인 | 남김: onenote.cloud.microsoft로 옮김. 새 주소를 문서·협업에 더함 |
| 확인 필요 | 문서·협업 | `atlassian.net` | 200 → https://www.atlassian.com/software · 다른 도메인 | 남김: 첫 화면만 서비스 소개로 이동. 실제 글·작업 공간은 하위 주소에 있다 |
| 확인 필요 | 문서·협업 | `diagrams.net` | 200 → https://www.drawio.com/ · 다른 도메인 | 남김: 같은 서비스(draw.io). app.diagrams.net이 아직 쓰임. drawio.com을 문서·협업에 더함 |
| 확인 필요 | 문서·협업 | `freepik.com` | 200 → https://www.magnific.com/ · 다른 도메인 | 남김: 같은 회사가 Magnific(by Freepik)으로 바꿈. magnific.com을 문서·협업에 더함 |
| 확인 필요 | 개발 | `wandb.ai` | 200 → https://forge.coreweave.com/wandb · 다른 도메인 | 남김: 첫 화면만 CoreWeave 소개로 이동. 프로젝트 주소(wandb.ai/이름)는 그대로 |
| 확인 필요 | 개발 | `console.anthropic.com` | 200 → https://platform.claude.com/ · 다른 도메인 | 남김: platform.claude.com으로 옮김. 새 주소를 개발에 더함 |
| 확인 필요 | 취업 | `all-con.co.kr` | https://all-con.co.kr/ 연결 실패(UNABLE_TO_VERIFY_LEAF_SIGNATURE) / https://www.all-con.co.kr/ 연결 실패(UNABLE_TO_VERIFY_LEAF_SIGNATURE) / http://all-con.co.kr/ 연결 실패(UNABLE_TO_VERIFY_LEAF_SIGNATURE) | 남김: 인증서 문제로 Node가 접속 못 함. curl -k로 '올콘 공모전·대외활동'이 열림. 브라우저 확인 필요 |
| 확인 필요 | 취업 | `greenhouse.io` | 200 → https://www.greenhouse.com/ · 다른 도메인 | 남김: 첫 화면만 greenhouse.com으로 이동. 채용 공고는 job-boards.greenhouse.io |
| 확인 필요 | 취업 | `exam.ybmnet.co.kr` | 200 → https://www.toeic.co.kr/ · 다른 도메인 | 남김: 같은 회사(YBM)의 toeic.co.kr로 이동. toeic.co.kr은 이미 취업 |
| 확인 필요 | 취업 | `opic.or.kr` | 200 → https://www.opic.co.kr/ · 다른 도메인 | 남김: opic.co.kr로 옮김. 새 주소를 취업에 더함 |
| 확인 필요 | 취업 | `ets.org` | https://ets.org/ 연결 실패(UND_ERR_HEADERS_OVERFLOW) / https://www.ets.org/ 연결 실패(UND_ERR_HEADERS_OVERFLOW) / http://ets.org/ 연결 실패(UND_ERR_HEADERS_OVERFLOW) | 남김: 응답 헤더가 커서 Node가 못 읽음. curl로 200 |
| 확인 필요 | 쇼핑 | `kream.co.kr` | https://kream.co.kr/ 시간 초과 / https://www.kream.co.kr/ 시간 초과 / http://kream.co.kr/ 시간 초과 | 남김: Node는 시간 초과, curl은 500(봇 차단으로 보임). KREAM은 운영 중인 리셀 쇼핑몰. 다음 확인 때 다시 본다 |
| 확인 필요 | 쇼핑 | `brand.naver.com` | 200 → https://sell.smartstore.naver.com/ · 다른 도메인 | 남김: 첫 화면만 판매자 센터로 이동. 브랜드스토어는 brand.naver.com/이름 |
| 확인 필요 | AI 도구 | `chat.openai.com` | 200 → https://chatgpt.com/ · 다른 도메인 | 남김: chatgpt.com의 옛 주소. chatgpt.com은 이미 AI 도구 |
| 확인 필요 | AI 도구 | `sora.com` | 403 → https://sora.chatgpt.com/ · 다른 도메인 | 남김: sora.chatgpt.com으로 이동(chatgpt.com 하위라 AI 도구). 403은 봇 차단 |
| 확인 필요 | AI 도구 | `gemini.google.com` | https://gemini.google.com/ 연결 실패(UND_ERR_HEADERS_OVERFLOW) / https://www.gemini.google.com/ 연결 실패(ENOTFOUND) / http://gemini.google.com/ 연결 실패(UND_ERR_HEADERS_OVERFLOW) | 남김: 응답 헤더가 커서 Node가 못 읽음. curl로 200 (Google Gemini) |
| 확인 필요 | AI 도구 | `notebooklm.google.com` | 200 → https://notebook.google.com/ · 다른 도메인 | 남김: notebook.google.com(Gemini Notebook)으로 옮김. 새 주소를 AI 도구에 더함(없으면 google.com의 검색·포털이 됨) |
| 확인 필요 | AI 도구 | `copilot.microsoft.com` | 200 → https://copilot.com/ · 다른 도메인 | 남김: copilot.com으로 옮김. 새 주소를 AI 도구에 더함 |
| 확인 필요 | AI 도구 | `lilys.ai` | 200 → https://readray.ai/ko/ · 다른 도메인 | 남김: 릴리스AI가 Readray로 이름을 바꿈(readray.ai). 새 주소를 AI 도구에 더함 |
| 확인 필요 | AI 도구 | `runwayml.com` | 200 → https://runway.com/ · 다른 도메인 | 남김: runway.com으로 옮김. 새 주소를 AI 도구에 더함 |
| 확인 필요 | SNS·소통 | `twitter.com` | 200 → https://x.com/ · 다른 도메인 | 남김: x.com의 옛 주소. x.com은 이미 SNS·소통 |
| 확인 필요 | SNS·소통 | `threads.net` | 200 → https://www.threads.com/ · 다른 도메인 | 남김: threads.com의 옛 주소. threads.com은 이미 SNS·소통 |
| 확인 필요 | SNS·소통 | `pinterest.co.kr` | 200 → https://kr.pinterest.com/ · 다른 도메인 | 남김: kr.pinterest.com으로 이동. pinterest.com은 이미 SNS·소통 |
| 확인 필요 | SNS·소통 | `mail.google.com` | 200 → https://accounts.google.com/v3/signin/identifier · 다른 도메인 | 남김: 로그인 화면으로 이동. 로그인하면 서비스가 열린다 |
| 확인 필요 | SNS·소통 | `calendar.google.com` | 200 → https://accounts.google.com/v3/signin/identifier · 다른 도메인 | 남김: 로그인 화면으로 이동. 로그인하면 서비스가 열린다 |
| 확인 필요 | SNS·소통 | `mail.naver.com` | 200 → https://nid.naver.com/nidlogin.login · 다른 도메인 | 남김: 로그인 화면으로 이동. 로그인하면 서비스가 열린다 |
| 확인 필요 | SNS·소통 | `mail.daum.net` | 200 → https://logins.daum.net/accounts/oauth/login.do · 다른 도메인 | 남김: 로그인 화면으로 이동. 로그인하면 서비스가 열린다 |
| 확인 필요 | SNS·소통 | `outlook.office.com` | 200 → https://outlook.cloud.microsoft/mail/ · 다른 도메인 | 남김: outlook.cloud.microsoft로 옮김. 새 주소를 SNS·소통에 더함 |
| 확인 필요 | SNS·소통 | `outlook.office365.com` | 200 → https://outlook.cloud.microsoft/mail/ · 다른 도메인 | 남김: outlook.cloud.microsoft로 옮김. 새 주소를 SNS·소통에 더함 |
| 확인 필요 | SNS·소통 | `zoom.us` | 200 → https://www.zoom.com/ko · 다른 도메인 | 남김: 첫 화면만 zoom.com으로 이동. 회의 주소는 zoom.us/j/…. zoom.com을 SNS·소통에 더함 |
| 확인 필요 | SNS·소통 | `meet.google.com` | 200 → https://workspace.google.com/products/meet/ · 다른 도메인 | 남김: 로그인 안 한 첫 화면만 Workspace 소개로 이동 |
| 확인 필요 | 생활 | `maps.google.com` | 200 → https://www.google.com/maps · 다른 도메인 | 남김: google.com/maps로 이동. 새 주소는 경로라 검색·포털이 된다 (알려진 한계) |
| 확인 필요 | 생활 | `map.daum.net` | 200 → https://map.kakao.com/ · 다른 도메인 | 남김: 같은 회사의 map.kakao.com으로 이동. map.kakao.com은 이미 생활 |
| 확인 필요 | 생활 | `letskorail.com` | 200 → https://www.korail.com/ · 다른 도메인 | 남김: korail.com으로 이동. korail.com은 이미 생활 |
| 확인 필요 | 생활 | `tickets.interpark.com` | 200 → https://nol.yanolja.com/ticket · 다른 도메인 | 남김: NOL 티켓(nol.yanolja.com/ticket)으로 이동. 옛 북마크용. 새 주소는 경로라 여행이 된다 (알려진 한계) |
| 확인 필요 | 생활 | `kma.go.kr` | 200 → https://www.weather.go.kr/w/index.do · 다른 도메인 | 남김: 기상청 날씨누리(weather.go.kr)로 이동. 새 주소를 생활에 더함 |
| 확인 필요 | 취미·여가 | `kakaopage.com` | 200 → https://page.kakao.com/ · 다른 도메인 | 남김: page.kakao.com으로 이동. page.kakao.com은 이미 취미·여가 |
| 확인 필요 | 취미·여가 | `battle.net` | https://battle.net/ 연결 실패(Error) / https://www.battle.net/ 연결 실패(Error) / http://battle.net/ 연결 실패(Error) | 남김: shop.battle.net으로 여러 번 넘겨 Node가 끊김. curl로 열림(블리자드 배틀넷) |
| 확인 필요 | 취미·여가 | `fow.kr` | 200 → https://www.fow.lol/ · 다른 도메인 | 남김: fow.lol로 옮김. 새 주소를 취미·여가에 더함 |
| 확인 필요 | 취미·여가 | `plaync.com` | 200 → https://www.nc.com/ · 다른 도메인 | 남김: 같은 회사의 nc.com으로 이동. nc.com을 취미·여가에 더함 |
| 확인 필요 | 취미·여가 | `ncsoft.com` | 200 → https://www.nc.com/ · 다른 도메인 | 남김: nc.com으로 이동. nc.com을 취미·여가에 더함 |
| 확인 필요 | 취미·여가 | `nintendo.co.kr` | 200 → https://www.nintendo.com/kr/ · 다른 도메인 | 남김: nintendo.com/kr로 이동. nintendo.com은 이미 취미·여가 |
| 확인 필요 | 취미·여가 | `sports.news.naver.com` | 200 → https://m.sports.naver.com/index · 다른 도메인 | 남김: m.sports.naver.com으로 이동(sports.naver.com 하위라 취미·여가) |
| 확인 필요 | 취미·여가 | `sports.chosun.com` | 200 → https://www.sportschosun.com/ · 다른 도메인 | 남김: sportschosun.com으로 옮김. 새 주소를 취미·여가에 더함 |
| 확인 필요 | 뉴스·지식 | `etnews.com` | 200 → https://www.etnews.com/ · "서비스 종료" | 남김: 기사 제목에 '서비스 종료'가 들어 있었을 뿐. 전자신문 운영 중 |
| 확인 필요 | 뉴스·지식 | `stdict.korean.go.kr` | 200 → https://kdict.korean.go.kr/standard/main/main.do · 다른 도메인 | 남김: 표준국어대사전이 kdict.korean.go.kr로 옮김. 새 주소를 뉴스·지식에 더함 |
| 확인 필요 | 금융 | `finance.naver.com` | 200 → https://stock.naver.com/ · 다른 도메인 | 남김: Npay 증권(stock.naver.com)으로 이동. 새 주소를 금융에 더함 |
| 확인 필요 | 금융 | `pay.naver.com` | 200 → https://nid.naver.com/nidlogin.login · 다른 도메인 | 남김: 로그인 화면으로 이동. 로그인하면 서비스가 열린다 |
| 확인 필요 | 금융 | `nhqv.com` | 200 → https://www.nhsec.com/ · 다른 도메인 | 남김: NH투자증권이 nhsec.com으로 옮김. 새 주소를 금융에 더함 |
| 확인 필요 | 금융 | `korbit.co.kr` | 200 → https://digitalx.miraeasset.com/ · 다른 도메인 | 남김: 코빗이 디지털엑스(digitalx.miraeasset.com)로 바뀜. miraeasset.com 하위라 금융 |
| 확인 필요 | 여행 | `skyscanner.net` | 200 → https://www.skyscanner.co.kr/ · 다른 도메인 | 남김: 접속한 나라(한국)의 skyscanner.co.kr로 이동. 같은 회사, skyscanner.co.kr은 이미 여행 |
| 확인 필요 | 여행 | `twayair.com` | 200 → https://www.trinityairways.com/ · 다른 도메인 | 남김: 티웨이항공이 트리니티항공(trinityairways.com)으로 바뀜. 새 주소를 여행에 더함 |
| 확인 필요 | 여행 | `triple.guide` | 200 → https://nol.yanolja.com/ · 다른 도메인 | 남김: 트리플이 NOL(nol.yanolja.com)로 합쳐짐. yanolja.com 하위라 여행 |
| 확인 필요 | 여행 | `travel.interpark.com` | 200 → https://nol.yanolja.com/ · 다른 도메인 | 남김: NOL(nol.yanolja.com)로 이동. yanolja.com 하위라 여행 |
| 확인 필요 | 음식·맛집 | `poing.co.kr` | 200 → https://m.poing.io/ · 다른 도메인 | 남김: poing.io로 옮김. 새 주소를 음식·맛집에 더함 |
| 확인 필요 | 검색·포털 | `google.co.kr` | 200 → https://www.google.com/ · 다른 도메인 | 남김: google.com으로 이동. 같은 검색·포털 |
| 확인 필요 | 검색·포털 | `yahoo.co.jp` | 500 → https://www.yahoo.co.jp/ | 남김: 일시적인 500. 다시 확인하니 200(Yahoo! JAPAN) |
| 확인 필요 | 분류하지 않는 사이트 | `sites.google.com` | 200 → https://accounts.google.com/v3/signin/identifier · 다른 도메인 | 남김: 로그인 화면으로 이동. 로그인하면 서비스가 열린다 |

<!-- 이 아래는 사람이 적는다. check-sites.mjs가 다시 써도 그대로 둔다 -->

## 처리한 주소

'없음'과 '확인 필요' 가운데 분류표에서 뺀 주소, 새로 더한 주소다. 뺀 주소는 위 표에 다시 나오지 않으므로 여기에 남긴다. (2026-12-02, 부록 후보 758개 기준)

### 뺀 주소 (16개)

| 결과 | 카테고리 | 주소 | 뺀 이유 |
|---|---|---|---|
| 없음 | 개발 | `softeer.ai` | DNS에 없음 (호스트·www 둘 다) |
| 없음 | 취업 | `recruiter.co.kr` | DNS에 없음 |
| 없음 | 취업 | `career.greetinghr.com` | 첫 화면 404. 회사별 채용 페이지는 하위 주소(회사.career.greetinghr.com)라 제목 키워드("채용")로만 잡힌다 |
| 없음 | 취업 | `ninehire.site` | 첫 화면 404. 회사별 채용 페이지는 하위 주소라 제목 키워드로만 잡힌다 |
| 없음 | 쇼핑 | `qoo10.com` | https 접속 안 됨, http 404 |
| 없음 | AI 도구 | `clova-x.naver.com` | DNS에 없음 (CLOVA X 종료) |
| 없음 | 음식·맛집 | `mangoplate.com` | DNS에 없음 (망고플레이트 종료) |
| 없음 | 음식·맛집 | `mcdelivery.co.kr` | DNS에 없음 |
| 확인 필요 | 블로그·글 | `post.naver.com` | 뺌: "포스트 서비스 종료 공지" |
| 확인 필요 | 블로그·글 | `blog.me` | 뺌: 접속 안 됨 (네이버 blog.me 주소 종료) |
| 확인 필요 | 개발 | `codeup.kr` | 뺌: "코드업 서비스 종료 안내" (2026-12-01) |
| 확인 필요 | 문서·협업 | `remove.bg` | 뺌: 서비스 종료, 캔바 배경 제거로 이동 (utm_campaign=remove_bg_sunsetting) |
| 확인 필요 | 생활 | `minwon.go.kr` | 뺌: 접속 안 됨 (민원24는 정부24 gov.kr로 합쳐짐, gov.kr은 이미 생활) |
| 확인 필요 | 여행 | `goodchoice.kr` | 뺌: 503. 여기어때는 yeogi.com(이미 여행)으로 옮김 |
| 확인 필요 | 금융 | `kbank.com` | 뺌: 미국 M&T 은행의 옛 주소였다(케이뱅크 아님). 케이뱅크 kbanknow.com을 더함 |
| 확인 필요 | 동영상 | `tv.naver.com` | 뺌: "서비스 종료" 안내(네이버TV). 서비스가 끝난 주소는 남기지 않는다(12/2 결정) |

### 새로 더한 주소 (24개)

같은 서비스가 옮긴 새 주소다. 옛 주소가 아직 열리면 옛 북마크를 위해 남겼다.

| 카테고리 | 더한 주소 | 옛 주소 |
|---|---|---|
| 동영상 | `sooplive.com` | sooplive.co.kr, afreecatv.com |
| 동영상 | `spartaclub.kr` | spartacodingclub.kr |
| 문서·협업 | `notion.com` | notion.so |
| 문서·협업 | `drawio.com` | diagrams.net |
| 문서·협업 | `onenote.cloud.microsoft` | onenote.com |
| 문서·협업 | `magnific.com` | freepik.com |
| 개발 | `platform.claude.com` | console.anthropic.com |
| 취업 | `opic.co.kr` | opic.or.kr |
| AI 도구 | `notebook.google.com` | notebooklm.google.com |
| AI 도구 | `copilot.com` | copilot.microsoft.com |
| AI 도구 | `runway.com` | runwayml.com |
| AI 도구 | `readray.ai` | lilys.ai |
| SNS·소통 | `outlook.cloud.microsoft` | outlook.office.com, outlook.office365.com |
| SNS·소통 | `zoom.com` | zoom.us |
| 생활 | `weather.go.kr` | kma.go.kr |
| 취미·여가 | `fow.lol` | fow.kr |
| 취미·여가 | `nc.com` | plaync.com, ncsoft.com |
| 취미·여가 | `sportschosun.com` | sports.chosun.com |
| 뉴스·지식 | `kdict.korean.go.kr` | stdict.korean.go.kr |
| 금융 | `kbanknow.com` | (kbank.com은 다른 회사라 뺌) |
| 금융 | `stock.naver.com` | finance.naver.com |
| 금융 | `nhsec.com` | nhqv.com |
| 여행 | `trinityairways.com` | twayair.com |
| 음식·맛집 | `poing.io` | poing.co.kr |

### 스크립트가 따로 다루는 주소

- `v.daum.net`: 다음 뉴스 기사 주소라 첫 화면(/)은 원래 404다. 첫 화면 대신 기사 주소 하나(`/v/20261202143125051`)로 확인한다 (`check-sites.mjs`의 `SAMPLE_PATHS`). 기사가 지워져 '없음'이 나오면 news.daum.net에서 새 기사 주소를 골라 바꾼다.
