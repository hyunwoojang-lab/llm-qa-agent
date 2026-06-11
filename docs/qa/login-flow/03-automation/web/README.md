# Login Flow 웹 자동화 (Playwright + TypeScript)

`the-internet.herokuapp.com/login` 로그인 플로우에 대한 Playwright 자동화 테스트입니다.
`02-test-cases-v2.json`의 자동화 가능 케이스 19개(TC-WEB-001 ~ TC-WEB-019)를 구현합니다.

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

# 특정 파일만 실행
npx playwright test tests/logout.spec.ts
```

## 디버깅

```bash
# UI 모드 (타임라인, 셀렉터 탐색)
npx playwright test --ui

# 헤드풀 모드로 브라우저 표시
npx playwright test --headed

# 단계별 디버거
npx playwright test --debug
```

## 리포트 확인

```bash
# 마지막 실행 HTML 리포트 열기
npx playwright show-report
```

## 구조

```
web/
├── package.json
├── tsconfig.json
├── playwright.config.ts
├── pages/
│   └── LoginPage.ts          # Page Object — 모든 셀렉터/액션 집중
└── tests/
    ├── login-success.spec.ts  # TC-WEB-001~002
    ├── login-failure.spec.ts  # TC-WEB-003~007
    ├── logout.spec.ts         # TC-WEB-008~011
    ├── validation.spec.ts     # TC-WEB-012~017
    └── ui-behavior.spec.ts    # TC-WEB-018~019
```

## 태그 규칙

테스트 제목에 `@P0`, `@P1`, `@P2`, `@smoke`, `@auth`, `@negative`, `@validation`,
`@security`, `@session`, `@performance`, `@ui`, `@accessibility`, `@happy-path` 등의
태그를 포함하여 `--grep`으로 선택 실행할 수 있습니다.

## 대상 사이트 동작 참고

- the-internet은 빈 값 제출도 서버로 전송되어 `Your username is invalid!` 또는
  `Your password is invalid!`를 반환합니다. HTML5 required 검증이 없습니다.
- 입력값에 trim 처리를 하지 않으므로 앞뒤 공백 포함 입력은 그대로 실패 처리됩니다.
- 로그아웃 후 뒤로 가기 시 캐시 제어가 없어 `/secure` URL이 보일 수 있어,
  TC-WEB-010은 Logout 버튼 미존재(보호 콘텐츠 비노출)로 검증합니다.
