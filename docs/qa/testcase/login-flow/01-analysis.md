# QA 분석 문서: 사용자 로그인 (login-flow)

- 작성일: 2026-06-08
- 플랫폼: Web + 반응형 웹 (모바일 브라우저 포함) — Playwright 통합 테스트 (AMB-007 해소됨, 2026-06-08 업데이트)
- 참조 URL: https://the-internet.herokuapp.com/login
- 작성자: qa-requirements-analyst

---

## 1. Feature Overview

사용자가 등록된 계정(username/password)으로 시스템에 인증하여 보안 영역(/secure 페이지)에 접근하는 기능이다. 유효하지 않은 자격증명 입력 시 에러 메시지를 표시하며 로그인 페이지에 머물고, 인증된 사용자는 로그아웃을 통해 세션을 종료할 수 있다.

---

## 2. Scope

### In-scope

- 유효한 자격증명으로 로그인 성공 및 /secure 페이지 이동
- 잘못된 username 입력 시 에러 메시지 표시
- 잘못된 password 입력 시 에러 메시지 표시
- /secure 페이지에서 로그아웃 및 로그인 페이지 복귀
- Username/Password 필수 입력 검증
- Web 및 모바일 브라우저(반응형 웹) 플랫폼에서의 동작 검증 — Playwright 통합 테스트 (AMB-007 해소됨)
- 로그인/로그아웃 후 화면 전환 및 메시지 표시 검증

### Out-of-scope

- 회원가입(계정 등록) 기능
- 비밀번호 찾기 / 재설정 기능
- 소셜 로그인 (OAuth, SSO 등)
- 계정 잠금 정책 (연속 실패 횟수 제한 등) — 명세에 미기술
- 다중 세션 관리
- 관리자 계정 또는 역할(Role) 기반 접근 제어
- /secure 페이지 내의 기능 (로그인/로그아웃 플로우 이외)
- 백엔드 API 단위 테스트

### Assumptions (ASM)

| ID | 가정 내용 |
|----|-----------|
| ASM-001 | 테스트 환경(https://the-internet.herokuapp.com/login)은 항상 접근 가능한 상태라고 가정한다. |
| ASM-002 | 유효 자격증명은 tomsmith / SuperSecretPassword! 하나만 존재한다. |
| ASM-003 | 필수 입력 검증(FR-5)은 클라이언트 측 커스텀 에러 메시지 방식으로 수행된다(서버 반환 방식 아님). AMB-004 해소됨. |
| ASM-004 | 모바일 플랫폼은 반응형 웹으로 구현되어 있으며, 모바일 브라우저에서 동일 URL로 접근한다. 네이티브 앱 없음. Playwright로 Web/Mobile 통합 테스트 가능. AMB-007 해소됨. |
| ASM-005 | 로그인 세션 유효 시간은 5분(비활성화 기준)이며, 5분간 아무 활동이 없으면 세션이 만료되어 재로그인이 필요하다. AMB-006 해소됨. |

### Dependencies (DEP)

| ID | 의존성 |
|----|--------|
| DEP-001 | 외부 서비스: https://the-internet.herokuapp.com — 테스트 대상 서버 가용성에 의존 |
| DEP-002 | 네트워크 연결: 테스트 실행 환경의 인터넷 연결 필요 |
| DEP-003 | 모바일 테스트: 반응형 웹 확정(AMB-007)으로 Playwright 모바일 뷰포트 에뮬레이션으로 대체 가능. 별도 iOS/Android 기기 불필요. |

---

## 3. User Stories

| ID | Role | Feature | Benefit | Source |
|----|------|---------|---------|--------|
| US-001 | As a 등록된 사용자 | I want 유효한 username과 password로 로그인 | so that 보안 영역에 접근할 수 있다 | FR-1 |
| US-002 | As a 미등록/오타 사용자 | I want 잘못된 username 입력 시 명확한 에러 메시지를 볼 수 있음 | so that 어떤 입력이 잘못되었는지 파악할 수 있다 | FR-2 |
| US-003 | As a 등록된 사용자 | I want 잘못된 password 입력 시 명확한 에러 메시지를 볼 수 있음 | so that 비밀번호 오류임을 즉시 인지할 수 있다 | FR-3 |
| US-004 | As a 인증된 사용자 | I want /secure 페이지에서 로그아웃 | so that 세션을 안전하게 종료할 수 있다 | FR-4 |
| US-005 | As a 사용자 | I want Username 또는 Password를 비워두고 로그인 시도 시 검증 피드백을 받음 | so that 필수 항목 누락을 인지할 수 있다 | FR-5 |
| US-006 | As a 인증된 사용자 | I want 로그아웃 후 뒤로 가기 버튼으로 /secure 페이지 재접근 불가 | so that 세션 종료 후 보안이 유지된다 | 추론 — AMB-008 참조 |

---

## 4. Acceptance Criteria

### US-001: 로그인 성공 (FR-1)

**US-001-AC-01** — 유효 자격증명으로 로그인 성공
```gherkin
Given 사용자가 로그인 페이지(https://the-internet.herokuapp.com/login)에 접근해 있고
  And Username 필드에 "tomsmith"을 입력하고
  And Password 필드에 "SuperSecretPassword!"을 입력했을 때
When "Login" 버튼을 클릭하면
Then URL이 "/secure"로 변경되고
  And 화면에 "You logged into a secure area!" 메시지가 표시된다
```

**US-001-AC-02** — 로그인 성공 후 로그인 페이지 재접근 시 자동 리다이렉트 (AMB-009 해소됨)
```gherkin
Given 사용자가 유효한 자격증명으로 로그인하여 /secure 페이지에 있을 때
When 직접 URL로 로그인 페이지(https://the-internet.herokuapp.com/login)에 접근하면
Then /secure 페이지로 자동 리다이렉트된다
```

> AC-02는 명세에서 추론된 항목이었으나 AMB-009 해소로 확정됨. 로그인 상태에서 /login 접근 시 /secure로 자동 리다이렉트.

---

### US-002: 로그인 실패 — 잘못된 username (FR-2)

**US-002-AC-01** — 존재하지 않는 username 입력 시 에러 메시지
```gherkin
Given 사용자가 로그인 페이지에 접근해 있고
  And Username 필드에 존재하지 않는 값(예: "invaliduser")을 입력하고
  And Password 필드에 임의의 값을 입력했을 때
When "Login" 버튼을 클릭하면
Then 로그인 페이지에 머물고
  And 에러 메시지 "Your username is invalid!" 가 표시된다
```

**US-002-AC-02** — 에러 메시지 표시 후 두 입력 필드 모두 초기화 (AMB-003 해소됨)
```gherkin
Given 잘못된 username으로 로그인을 시도하여 에러 메시지가 표시된 후
When 에러 메시지를 확인하면
Then Username 필드와 Password 필드가 모두 빈 값으로 초기화된다
```

> AMB-003 해소: 로그인 실패 후 Username과 Password 두 필드 모두 초기화로 확정.

---

### US-003: 로그인 실패 — 잘못된 password (FR-3)

**US-003-AC-01** — 유효한 username에 잘못된 password 입력 시 에러 메시지
```gherkin
Given 사용자가 로그인 페이지에 접근해 있고
  And Username 필드에 "tomsmith"을 입력하고
  And Password 필드에 잘못된 값(예: "wrongpassword")을 입력했을 때
When "Login" 버튼을 클릭하면
Then 로그인 페이지에 머물고
  And 에러 메시지 "Your password is invalid!" 가 표시된다
```

---

### US-004: 로그아웃 (FR-4)

**US-004-AC-01** — /secure 페이지에서 로그아웃 성공
```gherkin
Given 사용자가 로그인하여 /secure 페이지에 있을 때
When "Logout" 버튼을 클릭하면
Then 로그인 페이지로 리다이렉트되고
  And 화면에 "You logged out of the secure area!" 메시지가 표시된다
```

**US-004-AC-02** — 로그아웃 후 뒤로 가기 또는 /secure 직접 접근 시 로그인 페이지로 리다이렉트 (AMB-008 해소됨)
```gherkin
Given 사용자가 로그아웃을 완료한 후
When 브라우저 뒤로 가기 버튼을 누르거나 주소창에 직접 "/secure"를 입력하면
Then /secure 페이지에 접근되지 않고 로그인 페이지로 리다이렉트된다
  And /secure 페이지 내용이 캐시로 표시되지 않는다
```

> AMB-008 해소: 로그아웃 후 세션 차단 및 로그인 페이지 리다이렉트로 확정.

---

### US-005: 필수 입력 검증 (FR-5)

**US-005-AC-01** — Username과 Password 모두 비어 있을 때
```gherkin
Given 사용자가 로그인 페이지에 접근해 있고
  And Username 필드와 Password 필드가 모두 비어 있을 때
When "Login" 버튼을 클릭하면
Then 로그인이 진행되지 않고
  And 클라이언트 커스텀 에러 메시지가 표시된다
```

**US-005-AC-02** — Username만 비어 있을 때
```gherkin
Given 사용자가 로그인 페이지에 접근해 있고
  And Username 필드가 비어 있고
  And Password 필드에 값이 입력되어 있을 때
When "Login" 버튼을 클릭하면
Then 로그인이 진행되지 않고
  And Username 필수 입력에 대한 클라이언트 커스텀 에러 메시지가 표시된다
```

**US-005-AC-03** — Password만 비어 있을 때
```gherkin
Given 사용자가 로그인 페이지에 접근해 있고
  And Username 필드에 값이 입력되어 있고
  And Password 필드가 비어 있을 때
When "Login" 버튼을 클릭하면
Then 로그인이 진행되지 않고
  And Password 필수 입력에 대한 클라이언트 커스텀 에러 메시지가 표시된다
```

> AMB-004 해소: 클라이언트 커스텀 에러 메시지 방식으로 확정(서버 반환 방식 아님). 에러 메시지 구체적 문구는 다국어 지원(한국어+영어) 적용 대상.

---

## 5. Test Conditions (테스트 조건 도출)

### 5.1 동등 분할 (Equivalence Partitioning)

#### Username 입력값

| 클래스 | 설명 | 예시 값 | 유효/무효 |
|--------|------|---------|-----------|
| EC-U1 | 등록된 username | tomsmith | 유효 |
| EC-U2 | 존재하지 않는 username (비어 있지 않음) | invaliduser, admin, test | 무효 |
| EC-U3 | 빈 문자열 | "" | 무효 |
| EC-U4 | 공백 포함 입력 (앞뒤 또는 전체) | " tomsmith", "tomsmith ", "   " | 무효 — trim 없음, 별도 오류 처리 (AMB-005 해소됨) |
| EC-U5 | 대소문자 변형 | "TomSmith", "TOMSMITH", "tomSmith" | 무효 — 대소문자 구분 O (AMB-005 해소됨) |

#### Password 입력값

| 클래스 | 설명 | 예시 값 | 유효/무효 |
|--------|------|---------|-----------|
| EC-P1 | 올바른 password (tomsmith 계정) | SuperSecretPassword! | 유효 |
| EC-P2 | 잘못된 password (비어 있지 않음) | wrongpassword, 123456 | 무효 |
| EC-P3 | 빈 문자열 | "" | 무효 |
| EC-P4 | 공백 포함 입력 (앞뒤 또는 전체) | " SuperSecretPassword!", "   " | 무효 — trim 없음, 별도 오류 처리 (AMB-005 해소됨) |
| EC-P5 | 대소문자 변형 | "supersecretpassword!", "SUPERSECRETPASSWORD!" | 무효 |

### 5.2 경계값 분석 (Boundary Value Analysis)

> AMB-001 해소: Username과 Password 최대 길이 16자로 확정. 최소 길이는 별도 명시 없으며 빈 문자열만 차단.
> min=1자, max=16자 기준으로 min-1, min, min+1, max-1, max, max+1을 모두 적용합니다.

#### Username 경계값

| 항목 | 조건 | 값 | 유효/무효 |
|------|------|----|-----------|
| Username 최솟값 경계 (min-1) | 길이 0자 (빈 문자열) | "" | 무효 — 필수 입력 오류 |
| Username 최솟값 경계 (min) | 길이 1자 | "a" | 유효 (서버에서 존재 여부로 판별) |
| Username 최솟값 경계 (min+1) | 길이 2자 | "ab" | 유효 (서버에서 존재 여부로 판별) |
| Username 최댓값 경계 (max-1) | 길이 15자 | "123456789012345" | 유효 (서버에서 존재 여부로 판별) |
| Username 최댓값 경계 (max) | 길이 16자 | "1234567890123456" | 유효 (서버에서 존재 여부로 판별) |
| Username 최댓값 경계 (max+1) | 길이 17자 | "12345678901234567" | 무효 — 최대 길이 초과 오류 |

#### Password 경계값

| 항목 | 조건 | 값 | 유효/무효 |
|------|------|----|-----------|
| Password 최솟값 경계 (min-1) | 길이 0자 (빈 문자열) | "" | 무효 — 필수 입력 오류 |
| Password 최솟값 경계 (min) | 길이 1자 | "a" | 유효 (서버에서 일치 여부로 판별) |
| Password 최솟값 경계 (min+1) | 길이 2자 | "ab" | 유효 (서버에서 일치 여부로 판별) |
| Password 최댓값 경계 (max-1) | 길이 15자 | "aaaaaaaaaaaaaaa" | 유효 (서버에서 일치 여부로 판별) |
| Password 최댓값 경계 (max) | 길이 16자 | "aaaaaaaaaaaaaaaa" | 유효 (서버에서 일치 여부로 판별) |
| Password 최댓값 경계 (max+1) | 길이 17자 | "aaaaaaaaaaaaaaaaa" | 무효 — 최대 길이 초과 오류 |

### 5.3 상태 전이 (State Transition)

로그인 기능의 상태와 전이를 정의합니다.

| 현재 상태 | 이벤트 | 조건 | 다음 상태 | 기대 동작 |
|-----------|--------|------|-----------|-----------|
| 로그아웃 상태 (로그인 페이지) | Login 버튼 클릭 | username/password 유효 | 로그인 상태 (/secure) | /secure 이동, 성공 메시지 표시 |
| 로그아웃 상태 (로그인 페이지) | Login 버튼 클릭 | username 무효 | 로그아웃 상태 (로그인 페이지) | 에러 메시지 "Your username is invalid!" |
| 로그아웃 상태 (로그인 페이지) | Login 버튼 클릭 | username 유효, password 무효 | 로그아웃 상태 (로그인 페이지) | 에러 메시지 "Your password is invalid!" |
| 로그아웃 상태 (로그인 페이지) | Login 버튼 클릭 | username 또는 password 빈 값 | 로그아웃 상태 (로그인 페이지) | 클라이언트 커스텀 에러 메시지 표시 (AMB-004 해소됨) |
| 로그인 상태 (/secure) | Logout 버튼 클릭 | — | 로그아웃 상태 (로그인 페이지) | 로그인 페이지로 이동, 로그아웃 메시지 표시 |
| 로그인 상태 (/secure) | URL 직접 입력 (/login) | — | 로그인 상태 (/secure) | /secure로 자동 리다이렉트 (AMB-009 해소됨) |
| 로그아웃 상태 | URL 직접 입력 (/secure) 또는 뒤로 가기 | — | 로그아웃 상태 (로그인 페이지) | 로그인 페이지로 리다이렉트, /secure 캐시 표시 안 함 (AMB-008 해소됨) |
| 로그인 상태 (/secure) | 5분간 비활성화 | — | 로그아웃 상태 (로그인 페이지) | 세션 만료 후 로그인 페이지로 리다이렉트 (AMB-006 해소됨) |

### 5.4 결정 테이블 (Decision Table)

Username/Password 조합에 따른 로그인 결과:

| 조건 | C1 | C2 | C3 | C4 | C5 |
|------|----|----|----|----|-----|
| Username 비어 있음 | Y | N | N | N | N |
| Username 유효 (tomsmith) | N | Y | Y | N | N |
| Username 무효 (존재 안 함) | N | N | N | Y | Y |
| Password 비어 있음 | — | Y | N | Y | N |
| Password 유효 | — | N | Y | N | N |
| Password 무효 | — | N | N | N | Y |
| **기대 결과** | 필수 입력 오류 | 필수 입력 오류 | 로그인 성공 | 필수 입력 오류 | password 오류 |

---

## 6. Risk Analysis

| 영역 | 리스크 설명 | 발생가능성 | 영향도 | 우선순위 | 근거 |
|------|-------------|-----------|--------|----------|------|
| 인증 로직 | 유효 자격증명에도 로그인 실패 | 중 | 높음 | P0 | 핵심 플로우 차단, 사용자 전체 영향 |
| 에러 메시지 | username/password 오류 메시지 혼동 또는 미표시 | 낮 | 높음 | P0 | 보안 정보 노출 또는 UX 오류 |
| 세션 관리 | 로그아웃 후 /secure 페이지 재접근 가능 | 중 | 높음 | P0 | 보안 취약점 (세션 미파기) |
| 필수 입력 검증 | 빈 값으로 서버 요청 전송 가능 | 중 | 중 | P1 | 불필요한 서버 부하, UX 저하 |
| 성능 | 로그인 응답 시간 3초 이내 SLA 미준수 | 중 | 중 | P1 | 기준 확정: 3초 이내 (AMB-002 해소됨) |
| XSS | Username/Password 필드에 스크립트 주입 | 낮 | 높음 | P1 | 보안 테스트 범위 확정: XSS 포함 (AMB-010 해소됨) |
| SQL Injection | 로그인 입력값 통한 SQL 인젝션 | 낮 | 높음 | P1 | 보안 테스트 범위 확정: SQL Injection 포함 (AMB-010 해소됨) |
| Brute-force | 연속 로그인 실패를 통한 무차별 대입 공격 | 낮 | 높음 | P1 | 보안 테스트 범위 확정: Brute-force 방어 포함 (AMB-010 해소됨) |
| 대소문자 구분 | 대소문자 변형 username/password 입력 허용 여부 | 중 | 중 | P1 | 대소문자 구분 O 확정, EC-U5 테스트 설계 가능 (AMB-005 해소됨) |
| 모바일 UI | 가상 키보드로 인한 입력 필드 가림 현상 | 중 | 낮음 | P1 | 반응형 웹 확정(AMB-007 해소됨) — Playwright 모바일 뷰포트로 검증 |
| 브라우저 호환성 | Chrome 외 브라우저 지원 범위 외 동작 오류 | 낮 | 낮음 | P2 | Chrome Evergreen 단일 기준 확정 (AMB-011 해소됨) |
| 네트워크 오류 | 로그인 요청 중 네트워크 단절 시 처리 | 낮 | 중 | P2 | 상황별 에러 메시지 표시 확정 (AMB-012 해소됨) |
| 접근성 | 스크린 리더, 키보드 내비게이션 지원 | 낮 | 낮음 | P2 | 접근성 요구사항 없음 확정 — 범위 외 (AMB-013 해소됨) |
| 다국어 | 에러 메시지 한국어/영어 미표시 | 중 | 중 | P1 | 한국어+영어 동시 지원 확정 (AMB-015 해소됨) |
| 세션 만료 | 5분 비활성화 후 세션 미만료 | 중 | 높음 | P0 | 세션 5분 기준 확정 (AMB-006 해소됨) |

---

## 7. Platform-Specific Considerations

### 7.1 Web 플랫폼

#### 브라우저 호환성
- **확정 (AMB-011 해소됨):** Chrome Evergreen 최신 버전 단일 기준. Firefox, Safari, Edge는 테스트 범위 외.
- 검증 대상: Chrome 최신 버전 (Chromium 기반 Playwright 실행 환경과 일치)

#### 반응형 디자인 / 브레이크포인트
- **확정 (AMB-014 해소됨):** Web 기준 해상도 1920px(데스크탑). 반응형 웹이므로 모바일 뷰포트도 검증 대상에 포함.
- 검증 대상 뷰포트: 1920×1080 (데스크탑), 390×844 (iPhone 14 상당), 412×915 (Android 상당)

#### 키보드 내비게이션
- Tab 키로 Username → Password → Login 버튼 순서로 포커스 이동 검증 필요
- Enter 키로 Login 버튼 트리거 여부 검증 필요
- 포커스 표시(outline) 시각적 확인 필요

#### 마우스 인터랙션
- Login 버튼 클릭 후 중복 클릭(더블 클릭, 연속 클릭) 처리 동작 검증 필요

#### 접근성 (WCAG)
- **확정 (AMB-013 해소됨):** 접근성 요구사항 없음. 접근성 테스트케이스는 이번 범위에서 제외.

#### 보안 관련 (Web)
- autocomplete 속성: username 필드는 `autocomplete="username"`, password 필드는 `autocomplete="current-password"` 권장
- Password 필드 마스킹(type="password") 적용 여부 검증 필요
- HTTPS 연결 여부 확인 (테스트 환경 기준 이미 HTTPS)

---

### 7.2 Mobile 플랫폼 (반응형 웹 — Playwright 통합)

> **AMB-007 해소됨:** 모바일은 반응형 웹 방식으로 확정. 모바일 브라우저에서 동일 URL(https://the-internet.herokuapp.com/login)로 접근.
> 네이티브 앱 없음. Appium 불필요. Playwright 모바일 뷰포트 에뮬레이션으로 Web과 통합 테스트 가능.

#### 테스트 접근 방식
- Playwright의 모바일 디바이스 에뮬레이션(예: `devices['iPhone 14']`, `devices['Pixel 7']`) 사용
- 별도 iOS Simulator / Android Emulator / 실제 기기 환경 불필요

#### 뷰포트 및 반응형 레이아웃
- 검증 대상: 390×844 (iPhone 14 상당), 412×915 (Pixel 7 상당)
- 가로 회전 뷰포트: 844×390, 915×412
- 반응형 레이아웃에서 입력 필드와 Login 버튼이 화면 내에 정상 표시되는지 검증
- 가상 키보드 표시 시 Layout shift 발생 여부 및 Login 버튼 가림 여부 검증

#### 터치 인터랙션 (Playwright 에뮬레이션)
- 탭(Tap): Username 필드, Password 필드, Login/Logout 버튼 탭 동작
- 롱프레스: 입력 텍스트 선택/붙여넣기 동작 확인

#### 세션 동작 (모바일 브라우저)
- **AMB-006 해소됨 (세션 5분):** 5분 비활성화 후 세션 만료 — 모바일 브라우저에서도 동일 기준 적용
- 로그아웃 후 뒤로 가기(브라우저 내 뒤로 가기 버튼)로 /secure 접근 시 로그인 페이지 리다이렉트 검증 (AMB-008 해소됨)

#### 네트워크 오류 (모바일 브라우저)
- **AMB-012 해소됨:** 오프라인 상태에서 로그인 시도 시 상황별 에러 메시지 표시 검증
- Playwright의 네트워크 인터셉트(`route`)를 통한 오프라인/timeout/서버 오류 시뮬레이션

#### 다국어 (모바일)
- **AMB-015 해소됨:** 한국어/영어 전환 시 에러 메시지 및 UI 텍스트 정상 표시 검증

---

## 8. Non-Functional Requirements 평가

| NFR 항목 | 명세 기술 내용 | 확정 측정 기준 | 상태 |
|----------|--------------|---------------|------|
| 성능 | "로그인 응답은 빠르게 처리되어야 한다" | 로그인 응답 시간 3초 이내 | ✅ AMB-002 해소됨 |
| 보안 — XSS | "보안에 신경 써야 한다" | Username/Password 필드 XSS 방어 검증 | ✅ AMB-010 해소됨 |
| 보안 — SQL Injection | "보안에 신경 써야 한다" | 로그인 입력값 SQL Injection 방어 검증 | ✅ AMB-010 해소됨 |
| 보안 — Brute-force | "보안에 신경 써야 한다" | 연속 로그인 실패 Brute-force 방어 검증 | ✅ AMB-010 해소됨 |
| 세션 관리 | 미기술 | 비활성화 5분 후 세션 만료, 재로그인 필요 | ✅ AMB-006 해소됨 |
| 접근성 | 미기술 | 요구사항 없음 — 테스트 범위 외 | ✅ AMB-013 해소됨 |
| 다국어 지원 | 미기술 | 한국어 + 영어 동시 지원 (에러 메시지 포함) | ✅ AMB-015 해소됨 |
| 입력 길이 제한 | 미기술 | Username/Password 각각 최대 16자 | ✅ AMB-001 해소됨 |
| 필드 초기화 | 미기술 | 로그인 실패 후 두 필드 모두 초기화 | ✅ AMB-003 해소됨 |
| 가용성 | 미기술 | 외부 서비스(the-internet.herokuapp.com) 의존 — SLA 적용 불가 | 범위 외 |
