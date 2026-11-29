# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Claude Code 교육 과정("CLAUDE CODE CAMP") 소개 랜딩페이지. 빌드 도구 없는 정적 단일 파일 `index.html`(HTML + `<style>` + `<script>`) + Vercel 서버리스 함수 `api/chat.js`(챗봇 → OpenRouter), Vercel 배포.

IMPORTANT: GitHub 저장소가 Public이다. `.env`(OpenRouter 키)는 절대 커밋·업로드하지 말 것. `.gitignore`·`.vercelignore`에서 제외돼 있음. 키 값을 출력하거나 대화에 옮기지 말 것.

## 명령어
- 로컬 확인(정적만): `python3 -m http.server 8765` → http://localhost:8765/ (Claude in Chrome은 `file://` URL을 열지 못함). 이때 `/api/chat`이 없어 챗봇은 키워드 답으로 대체됨
- 로컬 확인(AI 챗봇 포함): `vercel dev` → `.env`의 `OPENROUTER_API_KEY`를 읽어 `/api/chat` 실행
- 프로덕션 키 등록: `vercel env add OPENROUTER_API_KEY production` (`.env`는 Vercel에 올라가지 않으므로 따로 등록해야 함)
- 스크립트 문법 검사: `sed -n '/<script>/,/<\/script>/p' index.html | sed '1d;$d' > /tmp/s.js && node --check /tmp/s.js`
- 배포: `vercel deploy --prod --yes` → https://1129-three.vercel.app (Vercel 프로젝트 이름 `1129`, `.vercel/`에 연결 정보 있음)
- 테스트·린트 없음. 수정 후 브라우저에서 1440px·모바일 폭 화면, 콘솔 에러, 가로 스크롤 여부로 검증

## 구조 (index.html 한 파일 안)
- 섹션 순서는 "Landing page Anatomy"를 따름: nav → hero → logos → problem → solution → testimonials → features/stats → how it works → curriculum → FAQ → final CTA(`#apply`) → footer
- CSS: 디자인 토큰(`:root` 변수) → 공통 컴포넌트(`.btn-*`, `.card`, `.eyebrow`) → 섹션별 → 반응형(1024/768/480) → 애니메이션 블록 순
- JS 4덩어리: hero 터미널 타이핑(`#term`), 스크롤 등장 + 숫자 카운트업(IntersectionObserver), 이메일 폼(`.js-form`), 챗봇(`#chat`, 오른쪽 아래 런처)

## 디자인 규칙 (NVIDIA 스타일 디자인 시스템 차용)
- 강조색은 그린 `--primary #76b900` 하나만. 한 화면에 초록 채움 버튼은 1개까지, 나머지는 `.btn-outline` / `.btn-outline-dark`
- 모서리 `--r: 2px`. 원형은 아바타·소셜 아이콘만
- 카드는 hairline 테두리 + 좌상단 12px 그린 사각형(`.card::before`). 그림자 금지(sticky nav만 예외)
- 폰트는 Pretendard(jsDelivr CDN) 하나
- NVIDIA·Anthropic 이름이나 로고는 쓰지 않음. 푸터에 "Anthropic과 제휴 관계 없음" 고지를 유지

## 주의사항
- `.reveal` 클래스는 JS가 붙임. 그래서 JS가 없거나 reduced-motion이면 콘텐츠가 그대로 보임. 새 요소를 등장 애니메이션 대상에 넣으려면 JS의 `targets` 셀렉터에 추가
- 카드 호버는 `translate`, 스크롤 등장은 `transform`을 씀. 같은 속성으로 합치면 등장 지연(`--d`)이 사라짐
- 카운트업은 `.n`, `.proof b` 텍스트의 첫 숫자만 애니메이션함(쉼표·소수점 유지)
- 챗봇: `getAnswer(q)`가 `POST /api/chat {question}` 호출 → 실패(키 없음 503, 업스트림 오류 502/504 등)하면 키워드 `RULES` 답으로 대체. 모델은 `.env`의 `OPENROUTER_MODEL`(기본 `deepseek/deepseek-v4-flash`)
- 과정 정보(가격·일정·FAQ)는 세 곳에 있음: 페이지 본문, `index.html`의 `RULES`, `api/chat.js`의 `SYSTEM` 프롬프트. 하나를 바꾸면 셋 다 맞출 것
- `/api/chat`에는 요청 제한(rate limit)이 없음. 공개 상태에서 남용되면 OpenRouter 크레딧이 소모됨
- 폼은 백엔드 없이 화면 메시지만 띄움. 실제 접수에는 별도 연동 필요
- 후기·가격·수강생 수·회사명·일정은 모두 샘플. 실제 정보로 바꾸기 전에는 실제 모집용이 아님
