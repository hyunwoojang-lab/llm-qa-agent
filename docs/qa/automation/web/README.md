# 웹 자동화 (Playwright + TypeScript)

`the-internet.herokuapp.com`의 여러 기능에 대한 Playwright 자동화 테스트를 모아두는 **공유 프로젝트**입니다.
feature마다 별도 프로젝트를 만들지 않고, 이 프로젝트의 `pages/`, `tests/` 하위에 기능을 추가합니다.

- `login-flow`: 로그인 플로우 (TC-WEB-001~019)
- `add-remove-elements`: Add/Remove Elements (TC-ARE-001~020)

## 사전 요구사항

- Node.js 18 이상
- 인터넷 연결 (대상 사이트가 외부 호스팅이므로 실제 네트워크 접근 필요)

## 설치

```bash
npm install
npx playwright install chromium
```

## 실행

```bash
# 전체 실행
npm test

# P0 케이스만 실행
npm run test:p0

# P1 케이스만 실행
npm run test:p1

# 스모크 케이스만 실행
npm run test:smoke

# 특정 케이스만 실행 (제목 grep)
npx playwright test --grep "TC-WEB-001"

# feature 폴더 단위로 실행
npx playwright test tests/login-flow
npx playwright test tests/add-remove-elements
```

> ⚠️ 위처럼 `npx playwright test`를 직접 실행하면 HTML 리포트가 항상 같은
> `playwright-report/index.html`에 덮어써집니다. feature/실행마다 구분된 리포트를
> 남기고 싶다면 아래 "리포트 확인" 섹션의 `npm run report --` 명령을 쓰세요.

## 리포트 확인

```bash
# 마지막 실행 HTML 리포트 열기
npx playwright show-report
```

기본적으로 `npx playwright test`를 직접 실행하면 매번 `playwright-report/index.html`이 덮어써집니다.
경로별로 구분된 리포트 파일을 남기고 싶다면 `npm run report -- <경로>`를 사용하세요. 리포트 이름은
경로에서 자동으로 뽑히고, 같은 경로로 다시 실행해도 기존 리포트를 덮어쓰지 않고 `_1`, `_2`처럼
번호가 자동으로 증가합니다. **새 feature 폴더가 생겨도 package.json이나 스크립트를 수정할 필요가
없습니다** — 그냥 그 폴더 경로를 인자로 넘기면 됩니다.

```bash
# 전체 실행 → playwright-report/fullTestResult_N/fullTestResult_N.html
npm run report -- full

# feature 폴더 단위 → playwright-report/login-flow_N/login-flow_N.html
npm run report -- tests/login-flow

# 다른 feature를 추가해도 그대로 동작 → playwright-report/checkout_N/checkout_N.html
npm run report -- tests/checkout

# 특정 spec 파일 단위 → playwright-report/login-flow-logout_N/login-flow-logout_N.html
npm run report -- tests/login-flow/logout.spec.ts

# --grep 등 playwright test 인자도 그대로 전달 가능 (경로 + 태그 AND 조건)
npm run report -- tests/login-flow --grep @smoke

# full과 --grep을 같이 쓰면 전체 feature를 대상으로 태그만 필터링
npm run report -- full --grep @smoke
```

`--grep`은 대소문자를 구분하지 않습니다 (`@smoke`, `@Smoke` 모두 동일하게 매칭됩니다).

각 리포트는 자체 폴더(`data/`, `trace/`, `index.html`, `<이름>.html` 포함) 안에 생성됩니다. `index.html`은
그대로 두고 식별하기 쉬운 이름의 복사본(`<이름>.html`)을 추가로 만들기 때문에, 다음 두 방법 모두 가능합니다.

```bash
# 1) Playwright 내장 명령으로 바로 열기 (로컬 서버 + 자동 오픈)
npx playwright show-report playwright-report/login-flow_1

# 2) 식별용 파일을 직접 열기 (탐색기/Finder에서 더블클릭해도 됨)
open playwright-report/login-flow_1/login-flow_1.html
```

`index.html`을 직접 이름 바꾸기(rename)하면 `show-report`가 여는 루트 페이지가 404가 나므로,
`index.html`은 항상 그대로 두고 복사본만 추가하는 방식을 씁니다. 내부 구현은
`scripts/generate-report.js`를 참고하세요.

## 디버깅

```bash
# UI 모드 (타임라인, 셀렉터 탐색)
npx playwright test --ui

# 헤드풀 모드로 브라우저 표시
npx playwright test --headed

# 단계별 디버거
npx playwright test --debug
```

## 구조

```
web/
├── package.json
├── tsconfig.json
├── playwright.config.ts
├── scripts/
│   └── generate-report.js     # feature별 HTML 리포트 생성 스크립트
├── pages/                     # Page Object — 평탄 구조 (화면 단위로 재사용)
│   ├── LoginPage.ts
│   └── AddRemoveElementsPage.ts
├── fixtures/                  # 테스트 데이터 — feature별 하위 폴더
│   └── add-remove-elements/
│       └── testData.ts
└── tests/                     # 테스트 스펙 — feature별 하위 폴더
    ├── login-flow/
    │   ├── login-success.spec.ts   # TC-WEB-001~002
    │   ├── login-failure.spec.ts   # TC-WEB-003~007
    │   ├── logout.spec.ts          # TC-WEB-008~011
    │   ├── validation.spec.ts      # TC-WEB-012~017
    │   └── ui-behavior.spec.ts     # TC-WEB-018~019
    └── add-remove-elements/
        ├── add-element.spec.ts        # TC-ARE-001~007
        ├── delete-element.spec.ts     # TC-ARE-008~014
        ├── state-persistence.spec.ts  # TC-ARE-015~018
        └── accessibility.spec.ts      # TC-ARE-019~020
```

## 태그 규칙

테스트 제목에 `@P0`, `@P1`, `@P2`, `@smoke`, `@auth`, `@negative`, `@validation`,
`@security`, `@session`, `@performance`, `@ui`, `@accessibility`, `@happy-path`,
`@add-element`, `@delete-element`, `@boundary`, `@regression`, `@known-behavior`,
`@state-persistence`, `@limit-test` 등의 태그를 포함하여 `--grep`으로 선택 실행할 수 있습니다.

## 대상 사이트 동작 참고

### login-flow

- the-internet은 빈 값 제출도 서버로 전송되어 `Your username is invalid!` 또는
  `Your password is invalid!`를 반환합니다. HTML5 required 검증이 없습니다.
- 입력값에 trim 처리를 하지 않으므로 앞뒤 공백 포함 입력은 그대로 실패 처리됩니다.
- 로그아웃 후 뒤로 가기 시 캐시 제어가 없어 `/secure` URL이 보일 수 있어,
  TC-WEB-010은 Logout 버튼 미존재(보호 콘텐츠 비노출)로 검증합니다.

### add-remove-elements

- Delete 버튼을 클릭하면 클릭한 버튼이 아니라 **항상 가장 먼저 추가된(첫 번째) 버튼**이 삭제됩니다
  (`$('#elements button:first-child').remove()`). 일반적인 통념과 반대되는 핵심 동작이며,
  TC-ARE-010~012/014가 이를 검증합니다.
- 새로고침/재방문 시 상태는 항상 초기화되며, 다른 탭/컨텍스트와도 상태를 공유하지 않습니다.
- 사이트 자체가 호출하는 Optimizely 트래킹 도메인이 DNS resolve에 실패하는 콘솔 에러를 항상
  발생시키므로, "콘솔 에러 없음" 같은 어서션은 사용하지 않습니다(기능과 무관한 사이트 노이즈).
