# 도구 사이트 품질 기준 (gemini2k.co.kr)

목표: **오류 0 · 취약점 0 · 계산 정확 · 누구나 쓰기 쉬운** 전문 도구 사이트.
이 문서가 기준이고, `qa/run.cjs` 가 기준을 자동으로 잰다. 기준을 바꾸면 점검기도 같이 고친다.

## 등급

| 등급 | 뜻 | 처리 |
|---|---|---|
| **error** | 사용자가 바로 겪는 결함·보안 구멍·법 위반 | **배포 금지.** 고치거나, 정당한 사유를 `allow.json`에 적는다 |
| **warn** | 품질을 떨어뜨리지만 기능은 동작 | 백로그. 매주 점검 때 건수가 늘면 안 된다 |

`allow.json` 예외는 `{ check, target(정규식), issue(정규식), reason, until }` 형식. 사유 없는 예외와 기한 지난 예외는 두지 않는다.

## 기준

### A. 오류 0 — `sweep`
- 전 페이지(한국어 + en/zh/ja)를 열었을 때 **JS 오류(pageerror) 0**. 콘솔 오류는 warn.
- 내부 자산(스크립트·CSS·이미지·JSON) **404 0**.
- 공통 셸: 로그인 버튼(`#acctBtn`)이 있어야 하고, `save:1` 도구에는 작업 저장 바가 있어야 한다.

### B. 계산 정확도 — `vectors`
- 계산 결과를 내는 도구는 `qa/vectors.json` 에 **시험값을 1건 이상** 둔다.
- 기대값은 **도구 코드가 아닌 공식·법령·공공기관 기준으로 따로 계산**하고 `basis`에 근거를 적는다(코드를 베끼면 버그도 같이 통과한다).
- 경계값(0, 음수, 월말·윤년, 반올림 경계)을 우선 넣는다. 세율·요율처럼 해마다 바뀌는 값은 **적용 연도와 고시 출처**를 basis 에 적고, 매년 1월에 다시 확인한다.

### C. 작업 저장 — `save`
- `save:1` 도구는 입력값 → 새로고침 → 복원 왕복 뒤 **값이 같고 오류가 없어야** 한다.
- 개인정보·비밀값(주민번호, 키, 토큰, 인증서)과 위치·타인 정보를 다루는 도구에는 `save:1`을 붙이지 않는다.

### D. 접근성 — `sweep` 기본 + `a11y`(axe-core, WCAG 2.2 A/AA)
- 이름 없는 버튼·링크 0, 레이블 없는 입력칸 0, alt 없는 이미지 0 (error).
- axe critical·serious 위반은 error, moderate·minor는 warn. **다크 모드 명암비**도 따로 잰다.
- h1은 페이지당 1개(사용자 문서 미리보기는 `role="document"`로 감싸 제외), id 중복 금지(warn).
- 터치 대상 24px 이상(WCAG 2.5.8, warn). 체크박스·라디오는 연결된 `<label>`까지 합친 영역으로 재고, 24px 원이 다른 조작 요소와 겹치지 않으면 간격 예외로 통과. 본문 속 링크는 제외.

### E. 모바일·UX — `sweep`
- 390px 폭에서 **가로 넘침 0**.
- 입력 즉시 결과(또는 분명한 실행 버튼), 오류 입력에는 오류 대신 안내 문구.
- 사용법(howto)·도움말(toolhelp)·관련 도구 섹션을 갖춘다(새 도구 체크리스트 참고).

### F. 보안 — `static` + `headers`
- **외부 스크립트·스타일 금지**: 광고·분석(AdSense·GA) 외 전부 `vendor/` 자체 호스팅(폐쇄망 호환·공급망 공격 차단).
- `http://` 자원 로드 금지, `target=_blank`는 `rel=noopener`.
- 사용자 입력을 HTML로 넣을 때는 `textContent` 또는 DOMPurify. `eval`·`new Function`은 쓰지 않는다(인라인 `<script>` 본문만 검사, warn). 사용자가 직접 쓴 코드를 실행하는 기능처럼 불가피하면 allow.json에 사유를 적는다.
- CSV 내보내기는 수식 주입 가드(`= + - @` 시작 셀 무력화).
- 운영 응답 헤더(`deploy/security-headers.conf`): **HSTS · nosniff · Referrer-Policy · CSP(frame-ancestors/object-src/base-uri) · Permissions-Policy**, 서버 버전 비노출, HTTP→HTTPS 301.
- **2단계(2026-12-05 Report-Only 관찰 → 2026-12-12 강제)**: `script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: + Google(애드센스 검토·GA)`, `worker-src 'self' blob:` — 허용목록 밖 외부 스크립트 차단. 정책 원본은 `deploy/security-headers.conf` 한 곳이며, QA 정적 서버가 같은 헤더를 붙이고 `sweep` 이 위반을 **오류**로 잡는다(`headers` 는 라이브 헤더가 저장소와 같은지 확인). 관찰 기간 위반 0을 확인하고 같은 정책을 별도 `Content-Security-Policy` 헤더로 강제한다(헤더 2개 = 둘 다 적용).
  - 광고 게재를 켜기 전: 애드센스는 국가별 도메인에서도 스크립트를 불러오므로 허용목록 재점검(처리방침 개정과 함께).
- 3단계 과제: `'unsafe-inline'` 제거(인라인 스크립트 5,667개 → nginx nonce 주입 또는 외부 파일화·해시) — 효과가 크지만 작업량이 큼.

### G. SEO·메타 — `static`
- 모든 페이지에 `html lang`, `title`(70자 이내 권장), `description`, `viewport`, `canonical`. JSON-LD는 파싱 가능해야 한다.

### H. 라이선스 — `static`
- `vendor/` 의 모든 라이브러리는 `NOTICE` 와 배포되는 `third-party-licenses.txt` 에 이름·버전·라이선스·저작권 고지가 있어야 한다.
- 허용 라이선스: MIT · BSD · Apache-2.0 · ISC · OFL · MPL-2.0(파일 단위 공개 의무 주의). **GPL·AGPL·비상업 라이선스는 쓰지 않는다.**

## 실행

```bash
cd qa && npm install          # 처음 한 번 (playwright-core, axe-core — 배포 안 됨)
node qa/run.cjs               # 전체: 빌드(distQA) → static·sweep·a11y·save·vectors·headers (약 80분: sweep 40·a11y 27·save 8)
node qa/run.cjs --only=static,sweep,vectors   # 배포 전 빠른 점검
node qa/run.cjs --no-build --only=a11y        # 이미 빌드한 distQA 로 일부만
node qa/run.cjs --only=headers                # 운영 서버 보안 헤더(네트워크 필요)
QA_PAGES=bmi.html,vat.html node qa/run.cjs --no-build --only=sweep,a11y   # 고친 페이지만(4개 언어판)
QA_LANGS=ko node qa/run.cjs --no-build --only=sweep                       # 한국어판만(약 10분)
```

결과는 `qa/reports/<시각>.md·.json` (git 제외). error 가 1건이라도 있으면 종료코드 1.

## 정례 일정

| 언제 | 무엇 |
|---|---|
| **배포 전마다** | `--only=static,sweep,vectors` error 0 확인 후 배포 |
| 배포 직후 | `--only=headers` + 바뀐 페이지 라이브 확인 |
| 매주 1회 | 전체 실행 → warn 건수 추세 기록(늘면 원인 확인) |
| 매년 1월 | 세율·요율·최저임금 등 연도 기준값 시험값 갱신 |

## 새 도구 체크리스트

1. `tools.js` 1줄(key·h·cat·related) + i18n 4개국어(`tool.{key}.t/.d`)
2. 사용법(howto)·도움말(toolhelp)·관련 도구
3. 입력칸에 `id` + `label`, 결과 영역에 `id` (저장·시험값에 필요)
4. 계산 도구면 `qa/vectors.json` 시험값(공식 근거)
5. 저장해도 되는 도구면 `save:1`
6. 새 라이브러리면 `vendor/` 자체 호스팅 + NOTICE·third-party-licenses.txt
7. `node qa/run.cjs --only=static,sweep,vectors` error 0
