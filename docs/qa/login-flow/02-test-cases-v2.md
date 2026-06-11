# 테스트케이스 명세: 사용자 로그인 (login-flow)

- 버전: v2
- 플랫폼: Web ONLY (Playwright + TypeScript)
- 작성일: 2026-06-09
- 기반 분석문서: 01-analysis.md
- 참조 URL: https://the-internet.herokuapp.com/login

---

## Summary

| 항목 | 수치 |
|------|------|
| 전체 케이스 수 | 28개 |
| automatable: true | 19개 |
| automatable: false (수동 검증 대상) | 9개 |
| P0 | 9개 (32%) |
| P1 | 14개 (50%) |
| P2 | 5개 (18%) |
| Platform | web 전용 28개 |

---

## Coverage Matrix

| AC ID | Covered by | 비고 |
|-------|-----------|------|
| US-001-AC-01 | TC-WEB-001, TC-WEB-002, TC-WEB-003, TC-WEB-004 | Positive 2개, Negative 2개 |
| US-001-AC-02 | TC-WEB-N09 | automatable: false — 사이트 리다이렉트 로직 미구현 |
| US-002-AC-01 | TC-WEB-005, TC-WEB-016 | Positive 2개 (EC-U2, EC-U4) |
| US-002-AC-02 | TC-WEB-006 | Positive 1개 |
| US-003-AC-01 | TC-WEB-007, TC-WEB-017 | Positive 2개 (EC-P2, EC-P4) |
| US-004-AC-01 | TC-WEB-008, TC-WEB-009 | Positive + Negative |
| US-004-AC-02 | TC-WEB-010, TC-WEB-011 | 뒤로 가기 + 직접 URL 접근 |
| US-005-AC-01 | TC-WEB-012 | Negative 1개 |
| US-005-AC-02 | TC-WEB-013 | Negative 1개 |
| US-005-AC-03 | TC-WEB-014 | Negative 1개 |
| ASM-005 (세션 만료) | TC-WEB-N01 | automatable: false — 세션 타임아웃 미구현 |
| AMB-010 (XSS) | TC-WEB-N03 | automatable: false — XSS 방어 로직 미구현 |
| AMB-010 (SQL Injection) | TC-WEB-N04 | automatable: false — SQL Injection 방어 로직 미구현 |
| AMB-010 (Brute-force) | TC-WEB-N05 | automatable: false — 계정 잠금/Rate-limit 미구현 |
| AMB-001 (Username 길이) | TC-WEB-N06 | automatable: false — 클라이언트/서버 길이 제한 없음 |
| AMB-001 (Password 길이) | TC-WEB-N07 | automatable: false — 클라이언트/서버 길이 제한 없음 |
| AMB-012 (네트워크 오류) | TC-WEB-N08 | automatable: false — 네트워크 오류 핸들링 없음 |
| AMB-015 (다국어) | TC-WEB-N02 | automatable: false — 언어 전환 UI 없음 |

---

## 자동화 대상 테스트 케이스 (automatable: true)

---

### TC-WEB-001: 유효한 자격증명으로 로그인 성공

| 항목 | 내용 |
|------|------|
| User Story | US-001 |
| AC | US-001-AC-01 |
| Priority | P0 |
| Platform | web |
| Type | Positive |
| Automatable | true |
| Tags | smoke, auth, happy-path |
| Covers | US-001-AC-01 |

**Preconditions:**
- 로그인 페이지(https://the-internet.herokuapp.com/login)에 접근 가능한 상태

**Steps:**
1. 브라우저로 https://the-internet.herokuapp.com/login 접속
   - Expected: Username 필드, Password 필드, "Login" 버튼이 표시됨
2. Username 필드에 `tomsmith` 입력
   - Expected: null
3. Password 필드에 `SuperSecretPassword!` 입력
   - Expected: 입력값이 마스킹(•••) 처리되어 표시됨
4. "Login" 버튼 클릭
   - Expected: URL이 `/secure`로 변경되고 화면에 "You logged into a secure area!" 메시지가 표시됨

**Postconditions:**
- 사용자가 /secure 페이지에 로그인된 상태로 유지됨

---

### TC-WEB-002: Enter 키로 로그인 성공

| 항목 | 내용 |
|------|------|
| User Story | US-001 |
| AC | US-001-AC-01 |
| Priority | P1 |
| Platform | web |
| Type | Positive |
| Automatable | true |
| Tags | auth, keyboard |
| Covers | US-001-AC-01 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태

**Steps:**
1. https://the-internet.herokuapp.com/login 접속
   - Expected: 로그인 페이지가 표시됨
2. Username 필드에 `tomsmith` 입력
   - Expected: null
3. Password 필드에 `SuperSecretPassword!` 입력
   - Expected: null
4. Password 필드에서 Enter 키 입력
   - Expected: URL이 `/secure`로 변경되고 "You logged into a secure area!" 메시지가 표시됨

**Postconditions:**
- 사용자가 /secure 페이지에 로그인된 상태로 유지됨

---

### TC-WEB-003: 대소문자 변형 username으로 로그인 실패

| 항목 | 내용 |
|------|------|
| User Story | US-001 |
| AC | US-001-AC-01 |
| Priority | P1 |
| Platform | web |
| Type | Negative |
| Automatable | true |
| Tags | auth, negative, case-sensitivity |
| Covers | US-001-AC-01 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태

**Steps:**
1. https://the-internet.herokuapp.com/login 접속
   - Expected: 로그인 페이지가 표시됨
2. Username 필드에 `TomSmith` 입력 (EC-U5 — 대소문자 변형)
   - Expected: null
3. Password 필드에 `SuperSecretPassword!` 입력
   - Expected: null
4. "Login" 버튼 클릭
   - Expected: 로그인 페이지에 머물고 "Your username is invalid!" 에러 메시지가 표시됨

**Postconditions:**
- 로그인 페이지에 머물며 비로그인 상태 유지

---

### TC-WEB-004: 대소문자 변형 password로 로그인 실패

| 항목 | 내용 |
|------|------|
| User Story | US-001 |
| AC | US-001-AC-01 |
| Priority | P1 |
| Platform | web |
| Type | Negative |
| Automatable | true |
| Tags | auth, negative, case-sensitivity |
| Covers | US-001-AC-01 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태

**Steps:**
1. https://the-internet.herokuapp.com/login 접속
   - Expected: 로그인 페이지가 표시됨
2. Username 필드에 `tomsmith` 입력
   - Expected: null
3. Password 필드에 `supersecretpassword!` 입력 (EC-P5 — 소문자 변형)
   - Expected: null
4. "Login" 버튼 클릭
   - Expected: 로그인 페이지에 머물고 "Your password is invalid!" 에러 메시지가 표시됨

**Postconditions:**
- 로그인 페이지에 머물며 비로그인 상태 유지

---

### TC-WEB-005: 존재하지 않는 username으로 로그인 실패

| 항목 | 내용 |
|------|------|
| User Story | US-002 |
| AC | US-002-AC-01 |
| Priority | P0 |
| Platform | web |
| Type | Positive |
| Automatable | true |
| Tags | auth, negative, error-message |
| Covers | US-002-AC-01 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태

**Steps:**
1. https://the-internet.herokuapp.com/login 접속
   - Expected: 로그인 페이지가 표시됨
2. Username 필드에 `invaliduser` 입력 (EC-U2 — 존재하지 않는 username)
   - Expected: null
3. Password 필드에 `anypassword123` 입력
   - Expected: null
4. "Login" 버튼 클릭
   - Expected: 로그인 페이지에 머물고 "Your username is invalid!" 에러 메시지가 표시됨

**Postconditions:**
- 로그인 페이지에 머물며 비로그인 상태 유지

---

### TC-WEB-006: 로그인 실패 후 두 입력 필드 모두 초기화 확인

| 항목 | 내용 |
|------|------|
| User Story | US-002 |
| AC | US-002-AC-02 |
| Priority | P1 |
| Platform | web |
| Type | Positive |
| Automatable | true |
| Tags | auth, field-clear, regression |
| Covers | US-002-AC-02 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태

**Steps:**
1. https://the-internet.herokuapp.com/login 접속
   - Expected: 로그인 페이지가 표시됨
2. Username 필드에 `invaliduser` 입력
   - Expected: null
3. Password 필드에 `anypassword123` 입력
   - Expected: null
4. "Login" 버튼 클릭
   - Expected: "Your username is invalid!" 에러 메시지가 표시됨
5. Username 필드와 Password 필드의 값 확인
   - Expected: Username 필드와 Password 필드 모두 빈 문자열("")로 초기화되어 있음

**Postconditions:**
- 로그인 페이지에 머물며 두 필드가 초기화된 상태

---

### TC-WEB-007: 유효한 username에 잘못된 password로 로그인 실패

| 항목 | 내용 |
|------|------|
| User Story | US-003 |
| AC | US-003-AC-01 |
| Priority | P0 |
| Platform | web |
| Type | Positive |
| Automatable | true |
| Tags | auth, negative, error-message |
| Covers | US-003-AC-01 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태

**Steps:**
1. https://the-internet.herokuapp.com/login 접속
   - Expected: 로그인 페이지가 표시됨
2. Username 필드에 `tomsmith` 입력
   - Expected: null
3. Password 필드에 `wrongpassword` 입력 (EC-P2 — 잘못된 password)
   - Expected: null
4. "Login" 버튼 클릭
   - Expected: 로그인 페이지에 머물고 "Your password is invalid!" 에러 메시지가 표시됨

**Postconditions:**
- 로그인 페이지에 머물며 비로그인 상태 유지

---

### TC-WEB-008: /secure 페이지에서 로그아웃 성공

| 항목 | 내용 |
|------|------|
| User Story | US-004 |
| AC | US-004-AC-01 |
| Priority | P0 |
| Platform | web |
| Type | Positive |
| Automatable | true |
| Tags | smoke, auth, logout |
| Covers | US-004-AC-01 |

**Preconditions:**
- `tomsmith` / `SuperSecretPassword!`로 로그인하여 /secure 페이지에 접근된 상태

**Steps:**
1. /secure 페이지에서 "Logout" 버튼 클릭
   - Expected: 로그인 페이지(https://the-internet.herokuapp.com/login)로 리다이렉트되고 "You logged out of the secure area!" 메시지가 표시됨

**Postconditions:**
- 로그인 페이지로 이동되고 세션이 종료된 상태

---

### TC-WEB-009: 비로그인 상태에서 /secure 직접 접근 시 로그인 페이지 리다이렉트

| 항목 | 내용 |
|------|------|
| User Story | US-004 |
| AC | US-004-AC-01 |
| Priority | P0 |
| Platform | web |
| Type | Negative |
| Automatable | true |
| Tags | auth, security, redirect |
| Covers | US-004-AC-01 |

**Preconditions:**
- 로그인하지 않은 상태 (세션 없음)

**Steps:**
1. 주소창에 https://the-internet.herokuapp.com/secure 직접 입력 후 접속
   - Expected: /secure 페이지 내용이 표시되지 않고 로그인 페이지(https://the-internet.herokuapp.com/login)로 리다이렉트됨

**Postconditions:**
- 로그인 페이지에 위치한 상태

---

### TC-WEB-010: 로그아웃 후 브라우저 뒤로 가기로 /secure 재접근 차단

| 항목 | 내용 |
|------|------|
| User Story | US-004, US-006 |
| AC | US-004-AC-02 |
| Priority | P0 |
| Platform | web |
| Type | Positive |
| Automatable | true |
| Tags | auth, security, session, back-navigation |
| Covers | US-004-AC-02 |

**Preconditions:**
- `tomsmith` / `SuperSecretPassword!`로 로그인하여 /secure 페이지에 접근 후 로그아웃 완료된 상태

**Steps:**
1. 로그인 페이지에서 브라우저 뒤로 가기 버튼 클릭
   - Expected: /secure 페이지 내용이 표시되지 않고 로그인 페이지(https://the-internet.herokuapp.com/login)로 리다이렉트됨
2. 화면에 /secure 캐시 내용 표시 여부 확인
   - Expected: /secure 페이지 본문 내용이 캐시로 표시되지 않음

**Postconditions:**
- 로그인 페이지에 위치하고 세션이 종료된 상태

---

### TC-WEB-011: 로그아웃 후 /secure URL 직접 입력 시 재접근 차단

| 항목 | 내용 |
|------|------|
| User Story | US-004, US-006 |
| AC | US-004-AC-02 |
| Priority | P0 |
| Platform | web |
| Type | Positive |
| Automatable | true |
| Tags | auth, security, session, direct-url |
| Covers | US-004-AC-02 |

**Preconditions:**
- `tomsmith` / `SuperSecretPassword!`로 로그인하여 /secure 페이지에 접근 후 로그아웃 완료된 상태

**Steps:**
1. 주소창에 https://the-internet.herokuapp.com/secure 직접 입력 후 접속
   - Expected: /secure 페이지 내용이 표시되지 않고 로그인 페이지(https://the-internet.herokuapp.com/login)로 리다이렉트됨

**Postconditions:**
- 로그인 페이지에 위치하고 세션이 종료된 상태

---

### TC-WEB-012: Username과 Password 모두 비어 있을 때 로그인 차단

| 항목 | 내용 |
|------|------|
| User Story | US-005 |
| AC | US-005-AC-01 |
| Priority | P1 |
| Platform | web |
| Type | Negative |
| Automatable | true |
| Tags | validation, required-field, negative |
| Covers | US-005-AC-01 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태
- Username 필드와 Password 필드가 모두 비어 있음

**Steps:**
1. https://the-internet.herokuapp.com/login 접속
   - Expected: Username 필드와 Password 필드가 모두 비어 있는 상태로 로그인 페이지가 표시됨
2. "Login" 버튼 클릭 (아무 값도 입력하지 않은 상태)
   - Expected: 로그인이 진행되지 않고 클라이언트 커스텀 에러 메시지가 표시되며 로그인 페이지에 머물음

**Postconditions:**
- 로그인 페이지에 머물며 비로그인 상태 유지

---

### TC-WEB-013: Username만 비어 있을 때 로그인 차단

| 항목 | 내용 |
|------|------|
| User Story | US-005 |
| AC | US-005-AC-02 |
| Priority | P1 |
| Platform | web |
| Type | Negative |
| Automatable | true |
| Tags | validation, required-field, negative |
| Covers | US-005-AC-02 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태

**Steps:**
1. https://the-internet.herokuapp.com/login 접속
   - Expected: 로그인 페이지가 표시됨
2. Username 필드를 비워 두고 Password 필드에 `SuperSecretPassword!` 입력
   - Expected: null
3. "Login" 버튼 클릭
   - Expected: 로그인이 진행되지 않고 Username 필수 입력에 대한 클라이언트 커스텀 에러 메시지가 표시되며 로그인 페이지에 머물음

**Postconditions:**
- 로그인 페이지에 머물며 비로그인 상태 유지

---

### TC-WEB-014: Password만 비어 있을 때 로그인 차단

| 항목 | 내용 |
|------|------|
| User Story | US-005 |
| AC | US-005-AC-03 |
| Priority | P1 |
| Platform | web |
| Type | Negative |
| Automatable | true |
| Tags | validation, required-field, negative |
| Covers | US-005-AC-03 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태

**Steps:**
1. https://the-internet.herokuapp.com/login 접속
   - Expected: 로그인 페이지가 표시됨
2. Username 필드에 `tomsmith` 입력하고 Password 필드를 비워 둠
   - Expected: null
3. "Login" 버튼 클릭
   - Expected: 로그인이 진행되지 않고 Password 필수 입력에 대한 클라이언트 커스텀 에러 메시지가 표시되며 로그인 페이지에 머물음

**Postconditions:**
- 로그인 페이지에 머물며 비로그인 상태 유지

---

### TC-WEB-015: 로그인 응답 시간 3초 이내 SLA 검증

| 항목 | 내용 |
|------|------|
| User Story | US-001 |
| AC | US-001-AC-01 |
| Priority | P1 |
| Platform | web |
| Type | Positive |
| Automatable | true |
| Tags | performance, sla |
| Covers | US-001-AC-01 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태
- 네트워크 정상 상태

**Steps:**
1. https://the-internet.herokuapp.com/login 접속
   - Expected: 로그인 페이지가 표시됨
2. Username 필드에 `tomsmith`, Password 필드에 `SuperSecretPassword!` 입력
   - Expected: null
3. "Login" 버튼 클릭 시점부터 타이머 시작
   - Expected: null
4. /secure 페이지 응답 완료 시점에 경과 시간 측정
   - Expected: "Login" 버튼 클릭부터 /secure 페이지 완전 로드까지 3000ms 이내

**Postconditions:**
- 사용자가 /secure 페이지에 로그인된 상태

---

### TC-WEB-016: 앞뒤 공백 포함 username 입력 시 로그인 실패

| 항목 | 내용 |
|------|------|
| User Story | US-002 |
| AC | US-002-AC-01 |
| Priority | P1 |
| Platform | web |
| Type | Negative |
| Automatable | true |
| Tags | auth, negative, whitespace, ec-u4 |
| Covers | US-002-AC-01 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태

**Steps:**
1. https://the-internet.herokuapp.com/login 접속
   - Expected: 로그인 페이지가 표시됨
2. Username 필드에 ` tomsmith` (앞에 공백 1개 포함) 입력 (EC-U4 — trim 없음)
   - Expected: null
3. Password 필드에 `SuperSecretPassword!` 입력
   - Expected: null
4. "Login" 버튼 클릭
   - Expected: 로그인 페이지에 머물고 "Your username is invalid!" 에러 메시지가 표시됨 (trim 없이 그대로 처리)

**Postconditions:**
- 로그인 페이지에 머물며 비로그인 상태 유지

---

### TC-WEB-017: 앞뒤 공백 포함 password 입력 시 로그인 실패

| 항목 | 내용 |
|------|------|
| User Story | US-003 |
| AC | US-003-AC-01 |
| Priority | P1 |
| Platform | web |
| Type | Negative |
| Automatable | true |
| Tags | auth, negative, whitespace, ec-p4 |
| Covers | US-003-AC-01 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태

**Steps:**
1. https://the-internet.herokuapp.com/login 접속
   - Expected: 로그인 페이지가 표시됨
2. Username 필드에 `tomsmith` 입력
   - Expected: null
3. Password 필드에 ` SuperSecretPassword!` (앞에 공백 1개 포함) 입력 (EC-P4 — trim 없음)
   - Expected: null
4. "Login" 버튼 클릭
   - Expected: 로그인 페이지에 머물고 "Your password is invalid!" 에러 메시지가 표시됨 (trim 없이 그대로 처리)

**Postconditions:**
- 로그인 페이지에 머물며 비로그인 상태 유지

---

### TC-WEB-018: Password 필드 마스킹 처리 확인

| 항목 | 내용 |
|------|------|
| User Story | US-001 |
| AC | US-001-AC-01 |
| Priority | P2 |
| Platform | web |
| Type | Positive |
| Automatable | true |
| Tags | security, ui, masking |
| Covers | US-001-AC-01 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태

**Steps:**
1. https://the-internet.herokuapp.com/login 접속
   - Expected: 로그인 페이지가 표시됨
2. Password 필드의 input type 속성 확인
   - Expected: Password 필드의 `type` 속성이 `"password"`임
3. Password 필드에 `SuperSecretPassword!` 입력
   - Expected: 입력한 문자가 화면에 마스킹(•••) 처리되어 표시되고 실제 텍스트가 노출되지 않음

**Postconditions:**
- 로그인 페이지에 머물며 비로그인 상태 유지 (로그인 시도 없음)

---

### TC-WEB-019: Tab 키 포커스 순서 검증

| 항목 | 내용 |
|------|------|
| User Story | US-001 |
| AC | US-001-AC-01 |
| Priority | P2 |
| Platform | web |
| Type | Positive |
| Automatable | true |
| Tags | keyboard, accessibility-adjacent, ui |
| Covers | US-001-AC-01 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태

**Steps:**
1. https://the-internet.herokuapp.com/login 접속
   - Expected: 로그인 페이지가 표시됨
2. Tab 키 1회 입력
   - Expected: Username 필드에 포커스가 이동함
3. Tab 키 1회 추가 입력
   - Expected: Password 필드에 포커스가 이동함
4. Tab 키 1회 추가 입력
   - Expected: "Login" 버튼에 포커스가 이동함

**Postconditions:**
- 로그인 페이지에 머물며 비로그인 상태 유지

---

## 수동 검증 대상 테스트 케이스 (automatable: false)

---

### TC-WEB-N01: 5분 비활성화 후 세션 만료 검증

| 항목 | 내용 |
|------|------|
| User Story | US-001 |
| AC | ASM-005 |
| Priority | P0 |
| Platform | web |
| Type | Negative |
| Automatable | false |
| Reason | the-internet.herokuapp.com에 세션 타임아웃 로직 미구현 — 실제 5분 대기 후 세션 만료 검증 불가. 자동화 비용도 비현실적(실시간 5분 대기). |
| Tags | session, security, manual-only |
| Covers | ASM-005 |

**Preconditions:**
- `tomsmith` / `SuperSecretPassword!`로 로그인하여 /secure 페이지에 접근된 상태

**Steps:**
1. /secure 페이지에서 5분간 아무 행동도 하지 않고 대기
   - Expected: null
2. 5분 경과 후 페이지를 갱신하거나 임의의 링크 클릭
   - Expected: 세션이 만료되어 로그인 페이지(https://the-internet.herokuapp.com/login)로 리다이렉트됨

**Postconditions:**
- 세션이 만료되어 로그인 페이지에 위치

---

### TC-WEB-N02: 다국어 에러 메시지 표시 검증 (한국어/영어)

| 항목 | 내용 |
|------|------|
| User Story | US-002, US-003, US-005 |
| AC | US-002-AC-01, US-003-AC-01, US-005-AC-01 |
| Priority | P1 |
| Platform | web |
| Type | Positive |
| Automatable | false |
| Reason | the-internet.herokuapp.com에 한국어/영어 언어 전환 UI가 없음 — 다국어 에러 메시지 전환 검증 불가. |
| Tags | i18n, error-message, manual-only |
| Covers | US-002-AC-01 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태

**Steps:**
1. 브라우저 언어 설정을 한국어(ko-KR)로 변경 후 로그인 페이지 접속
   - Expected: null
2. 잘못된 username `invaliduser`로 로그인 시도
   - Expected: 에러 메시지가 한국어로 표시됨 (예: "사용자 이름이 올바르지 않습니다!")
3. 브라우저 언어 설정을 영어(en-US)로 변경 후 동일 시도
   - Expected: 에러 메시지가 영어로 표시됨 ("Your username is invalid!")

**Postconditions:**
- 로그인 페이지에 머물며 비로그인 상태 유지

---

### TC-WEB-N03: Username 필드 XSS 입력 방어 검증

| 항목 | 내용 |
|------|------|
| User Story | US-002 |
| AC | US-002-AC-01 |
| Priority | P1 |
| Platform | web |
| Type | Negative |
| Automatable | false |
| Reason | the-internet.herokuapp.com에 XSS 방어 로직이 구현되어 있지 않음 — 실제 스크립트 실행 차단 동작 검증 불가. 보안 침투 테스트 성격의 케이스. |
| Tags | security, xss, manual-only |
| Covers | US-002-AC-01 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태

**Steps:**
1. https://the-internet.herokuapp.com/login 접속
   - Expected: 로그인 페이지가 표시됨
2. Username 필드에 `<script>alert('xss')</script>` 입력
   - Expected: null
3. Password 필드에 `anypassword123` 입력
   - Expected: null
4. "Login" 버튼 클릭
   - Expected: 스크립트가 실행되지 않고 에러 메시지가 텍스트 그대로 표시되며 로그인 페이지에 머물음

**Postconditions:**
- XSS 스크립트가 실행되지 않고 로그인 페이지에 머무는 상태

---

### TC-WEB-N04: Password 필드 SQL Injection 방어 검증

| 항목 | 내용 |
|------|------|
| User Story | US-003 |
| AC | US-003-AC-01 |
| Priority | P1 |
| Platform | web |
| Type | Negative |
| Automatable | false |
| Reason | the-internet.herokuapp.com에 SQL Injection 방어 로직 미구현 — 실제 SQL Injection 차단 동작 검증 불가. 보안 침투 테스트 성격의 케이스. |
| Tags | security, sql-injection, manual-only |
| Covers | US-003-AC-01 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태

**Steps:**
1. https://the-internet.herokuapp.com/login 접속
   - Expected: 로그인 페이지가 표시됨
2. Username 필드에 `tomsmith` 입력
   - Expected: null
3. Password 필드에 `' OR '1'='1` 입력
   - Expected: null
4. "Login" 버튼 클릭
   - Expected: SQL Injection이 차단되어 로그인 페이지에 머물고 "Your password is invalid!" 에러 메시지가 표시됨. 로그인이 성공되지 않음.

**Postconditions:**
- SQL Injection이 차단되고 로그인 페이지에 머무는 상태

---

### TC-WEB-N05: Brute-force 연속 로그인 실패 방어 검증

| 항목 | 내용 |
|------|------|
| User Story | US-002, US-003 |
| AC | US-002-AC-01 |
| Priority | P1 |
| Platform | web |
| Type | Negative |
| Automatable | false |
| Reason | the-internet.herokuapp.com에 계정 잠금 및 Rate-limit 로직 미구현 — Brute-force 방어 동작 검증 불가. |
| Tags | security, brute-force, manual-only |
| Covers | US-002-AC-01 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태

**Steps:**
1. https://the-internet.herokuapp.com/login 접속
   - Expected: 로그인 페이지가 표시됨
2. `invaliduser` / `wrongpassword` 조합으로 10회 연속 로그인 시도
   - Expected: null
3. 10회 시도 후 결과 확인
   - Expected: 계정 잠금 또는 Rate-limit 메시지가 표시되거나 추가 로그인 시도가 일시적으로 차단됨

**Postconditions:**
- 계정이 일시적으로 잠금되거나 Rate-limit이 적용된 상태

---

### TC-WEB-N06: Username 최대 길이 초과(17자) 입력 차단 검증

| 항목 | 내용 |
|------|------|
| User Story | US-005 |
| AC | US-005-AC-02 |
| Priority | P2 |
| Platform | web |
| Type | Negative |
| Automatable | false |
| Reason | the-internet.herokuapp.com에 클라이언트/서버 측 Username 길이 제한(max=16) 로직이 없음 — 17자 입력 차단 동작 검증 불가. |
| Tags | validation, boundary, max-length, manual-only |
| Covers | US-005-AC-02 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태

**Steps:**
1. https://the-internet.herokuapp.com/login 접속
   - Expected: 로그인 페이지가 표시됨
2. Username 필드에 `12345678901234567` (17자, max+1 경계값) 입력 시도
   - Expected: 최대 길이 16자 제한으로 인해 17번째 문자 이후로 입력되지 않거나 에러 메시지가 표시됨

**Postconditions:**
- 로그인 페이지에 머물며 비로그인 상태 유지

---

### TC-WEB-N07: Password 최대 길이 초과(17자) 입력 차단 검증

| 항목 | 내용 |
|------|------|
| User Story | US-005 |
| AC | US-005-AC-03 |
| Priority | P2 |
| Platform | web |
| Type | Negative |
| Automatable | false |
| Reason | the-internet.herokuapp.com에 클라이언트/서버 측 Password 길이 제한(max=16) 로직이 없음 — 17자 입력 차단 동작 검증 불가. |
| Tags | validation, boundary, max-length, manual-only |
| Covers | US-005-AC-03 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태

**Steps:**
1. https://the-internet.herokuapp.com/login 접속
   - Expected: 로그인 페이지가 표시됨
2. Username 필드에 `tomsmith` 입력
   - Expected: null
3. Password 필드에 `aaaaaaaaaaaaaaaaa` (17자, max+1 경계값) 입력 시도
   - Expected: 최대 길이 16자 제한으로 인해 17번째 문자 이후로 입력되지 않거나 에러 메시지가 표시됨

**Postconditions:**
- 로그인 페이지에 머물며 비로그인 상태 유지

---

### TC-WEB-N08: 네트워크 오프라인 상태에서 로그인 시도 시 오류 처리 검증

| 항목 | 내용 |
|------|------|
| User Story | US-001 |
| AC | US-001-AC-01 |
| Priority | P2 |
| Platform | web |
| Type | Negative |
| Automatable | false |
| Reason | the-internet.herokuapp.com에 네트워크 오류 상황별 에러 메시지 핸들링 로직이 없음 — 오프라인 시 별도 UI 피드백 없이 브라우저 기본 오류 페이지만 표시됨. |
| Tags | network, error-handling, manual-only |
| Covers | US-001-AC-01 |

**Preconditions:**
- 로그인 페이지에 접근 가능한 상태

**Steps:**
1. https://the-internet.herokuapp.com/login 접속
   - Expected: 로그인 페이지가 표시됨
2. Username 필드에 `tomsmith`, Password 필드에 `SuperSecretPassword!` 입력
   - Expected: null
3. 네트워크 연결 비활성화 (WiFi 끄기 또는 DevTools Network throttling "Offline" 설정)
   - Expected: null
4. "Login" 버튼 클릭
   - Expected: 사이트 자체 에러 메시지가 표시되거나 네트워크 오류를 안내하는 메시지가 표시됨 (브라우저 기본 오류 페이지 대신 상황별 피드백 제공)

**Postconditions:**
- 네트워크가 복구되면 로그인 페이지가 정상 상태로 복원됨

---

### TC-WEB-N09: 로그인 상태에서 /login 직접 접근 시 /secure 자동 리다이렉트

| 항목 | 내용 |
|------|------|
| User Story | US-001 |
| AC | US-001-AC-02 |
| Priority | P1 |
| Platform | web |
| Type | Positive |
| Automatable | false |
| Reason | the-internet.herokuapp.com에 로그인 상태에서 /login 재접근 시 /secure로 리다이렉트하는 로직이 미구현됨 — 실제로 로그인 상태에서 /login 접근이 차단되지 않음. |
| Tags | auth, redirect, session, manual-only |
| Covers | US-001-AC-02 |

**Preconditions:**
- `tomsmith` / `SuperSecretPassword!`로 로그인하여 /secure 페이지에 접근된 상태

**Steps:**
1. 주소창에 https://the-internet.herokuapp.com/login 직접 입력 후 접속
   - Expected: /secure 페이지로 자동 리다이렉트됨 (/login 페이지가 표시되지 않음)

**Postconditions:**
- /secure 페이지에 로그인된 상태 유지
