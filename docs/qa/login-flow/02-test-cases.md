# 테스트케이스 명세: 사용자 로그인 (login-flow)

- 작성일: 2026-06-08
- 버전: 1.0
- 참조 문서: 01-analysis.md
- 테스트 환경 URL: https://the-internet.herokuapp.com/login
- 유효 자격증명: tomsmith / SuperSecretPassword!
- 플랫폼: Web (Chrome 1920px) + Mobile (반응형 웹, Playwright 에뮬레이션)
- 자동화 도구: Playwright + TypeScript

---

## 커버리지 요약

| FR | 설명 | 관련 케이스 수 | Positive | Negative | Security | Performance | Boundary |
|----|------|--------------|----------|----------|----------|-------------|----------|
| FR-1 | 로그인 성공 | 4 | 2 | 0 | 0 | 1 | 1 |
| FR-2 | 잘못된 username 로그인 실패 | 4 | 0 | 4 | 0 | 0 | 0 |
| FR-3 | 잘못된 password 로그인 실패 | 4 | 0 | 4 | 0 | 0 | 0 |
| FR-4 | 로그아웃 | 4 | 2 | 2 | 0 | 0 | 0 |
| FR-5 | 필수 입력 검증 | 3 | 0 | 3 | 0 | 0 | 0 |
| 보안 | XSS / SQL Injection / Brute-force | 5 | 0 | 0 | 5 | 0 | 0 |
| 경계값 | 최대 입력 길이 16자 | 4 | 0 | 2 | 0 | 0 | 4 (포함) |
| 기타 | 대소문자 구분, 공백 처리, 세션 만료, 모바일 UI | 4 | 0 | 3 | 0 | 0 | 0 |
| **합계** | | **32** | **4** | **18** | **5** | **1** | **4** |

---

## AC 추적성 매트릭스

| AC ID | 검증하는 테스트케이스 |
|-------|-------------------|
| US-001-AC-01 | TC-LOGIN-001, TC-LOGIN-014 |
| US-001-AC-02 | TC-LOGIN-003 |
| US-002-AC-01 | TC-LOGIN-005, TC-LOGIN-006, TC-LOGIN-007, TC-LOGIN-008 |
| US-002-AC-02 | TC-LOGIN-009 |
| US-003-AC-01 | TC-LOGIN-010, TC-LOGIN-011, TC-LOGIN-012, TC-LOGIN-013 |
| US-004-AC-01 | TC-LOGIN-015 |
| US-004-AC-02 | TC-LOGIN-016, TC-LOGIN-017 |
| US-005-AC-01 | TC-LOGIN-018 |
| US-005-AC-02 | TC-LOGIN-019 |
| US-005-AC-03 | TC-LOGIN-020 |

---

## FR-1: 로그인 성공

---

### TC-LOGIN-001

- **제목**: 유효한 자격증명으로 로그인 성공 후 /secure 페이지 이동
- **Priority**: P0
- **Platform**: Both
- **연관 FR**: FR-1
- **연관 AC**: US-001-AC-01
- **테스트 유형**: Positive
- **Tags**: smoke, regression, auth, automatable

**전제조건**
- 로그인 페이지(https://the-internet.herokuapp.com/login)에 접근 가능한 상태
- 로그아웃 상태 (세션 없음)

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Username 필드에 "tomsmith"를 입력한다 | Username 필드에 "tomsmith"가 입력된다 |
| 3 | Password 필드에 "SuperSecretPassword!"를 입력한다 | Password 필드에 입력값이 마스킹(●●●)으로 표시된다 |
| 4 | "Login" 버튼을 클릭한다 | 로그인 요청이 처리된다 |

**기대 결과**
- URL이 "/secure"로 변경된다
- "You logged into a secure area!" 메시지가 화면에 표시된다
- "Logout" 버튼이 표시된다

---

### TC-LOGIN-002

- **제목**: 로그인 성공 후 로그인 페이지 재접근 시 /secure로 자동 리다이렉트
- **Priority**: P1
- **Platform**: Both
- **연관 FR**: FR-1
- **연관 AC**: US-001-AC-02
- **테스트 유형**: Positive
- **Tags**: regression, auth, automatable

**전제조건**
- 유효한 자격증명(tomsmith / SuperSecretPassword!)으로 로그인하여 /secure 페이지에 있는 상태

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | 주소창에 https://the-internet.herokuapp.com/login 을 직접 입력하고 이동한다 | 로그인 요청이 처리된다 |

**기대 결과**
- /login 페이지에 머물지 않고 /secure 페이지로 자동 리다이렉트된다
- 로그인 폼이 표시되지 않는다

---

### TC-LOGIN-003

- **제목**: 로그인 응답 시간이 3초 이내인지 확인
- **Priority**: P1
- **Platform**: Both
- **연관 FR**: FR-1
- **연관 AC**: US-001-AC-01
- **테스트 유형**: Performance
- **Tags**: performance, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태
- 로그아웃 상태 (세션 없음)

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Username 필드에 "tomsmith"를 입력한다 | 입력된다 |
| 3 | Password 필드에 "SuperSecretPassword!"를 입력한다 | 입력된다 |
| 4 | "Login" 버튼 클릭 시각을 기록하고 클릭한다 | 로그인 요청이 전송된다 |
| 5 | /secure 페이지가 표시된 시각을 기록한다 | 응답 완료 시각이 기록된다 |

**기대 결과**
- "Login" 버튼 클릭부터 /secure 페이지 완전 로드까지 경과 시간이 3,000ms(3초) 이내이다

---

### TC-LOGIN-004

- **제목**: Username 16자(최댓값) 입력으로 로그인 시도 시 정상 처리
- **Priority**: P1
- **Platform**: Both
- **연관 FR**: FR-1
- **연관 AC**: US-001-AC-01
- **테스트 유형**: Boundary
- **Tags**: regression, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태
- 로그아웃 상태 (세션 없음)

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Username 필드에 16자 문자열("1234567890123456")을 입력한다 | 16자가 모두 입력된다 |
| 3 | Password 필드에 임의의 값("wrongpassword1")을 입력한다 | 입력된다 |
| 4 | "Login" 버튼을 클릭한다 | 로그인 요청이 처리된다 |

**기대 결과**
- 16자 입력이 잘려 나가지 않고 그대로 서버로 전송된다
- 서버에서 "Your username is invalid!" 에러 메시지가 표시된다 (16자 username은 존재하지 않는 계정이므로)
- 17번째 글자 이상 입력 시에는 입력이 차단(max 16자 적용)된다

---

## FR-2: 잘못된 username으로 로그인 실패

---

### TC-LOGIN-005

- **제목**: 존재하지 않는 username 입력 시 에러 메시지 표시
- **Priority**: P0
- **Platform**: Both
- **연관 FR**: FR-2
- **연관 AC**: US-002-AC-01
- **테스트 유형**: Negative
- **Tags**: smoke, regression, auth, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태
- 로그아웃 상태 (세션 없음)

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Username 필드에 "invaliduser"를 입력한다 | 입력된다 |
| 3 | Password 필드에 "anypassword"를 입력한다 | 입력된다 |
| 4 | "Login" 버튼을 클릭한다 | 로그인 요청이 처리된다 |

**기대 결과**
- URL이 /login에 머문다 (/secure로 이동하지 않는다)
- 에러 메시지 "Your username is invalid!"가 화면에 표시된다
- Username 필드와 Password 필드가 모두 빈 값으로 초기화된다

---

### TC-LOGIN-006

- **제목**: 대소문자 변형 username 입력 시 로그인 실패
- **Priority**: P1
- **Platform**: Both
- **연관 FR**: FR-2
- **연관 AC**: US-002-AC-01
- **테스트 유형**: Negative
- **Tags**: regression, auth, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태
- 로그아웃 상태 (세션 없음)

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Username 필드에 "TomSmith"를 입력한다 | 입력된다 |
| 3 | Password 필드에 "SuperSecretPassword!"를 입력한다 | 입력된다 |
| 4 | "Login" 버튼을 클릭한다 | 로그인 요청이 처리된다 |

**기대 결과**
- URL이 /login에 머문다
- 에러 메시지 "Your username is invalid!"가 표시된다 (대소문자 구분 적용)
- 두 필드가 모두 초기화된다

---

### TC-LOGIN-007

- **제목**: username 앞뒤 공백 포함 입력 시 로그인 실패 (trim 없음)
- **Priority**: P1
- **Platform**: Both
- **연관 FR**: FR-2
- **연관 AC**: US-002-AC-01
- **테스트 유형**: Negative
- **Tags**: regression, auth, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태
- 로그아웃 상태 (세션 없음)

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Username 필드에 " tomsmith"(앞에 공백 1개 포함)를 입력한다 | 공백 포함 값이 입력된다 |
| 3 | Password 필드에 "SuperSecretPassword!"를 입력한다 | 입력된다 |
| 4 | "Login" 버튼을 클릭한다 | 로그인 요청이 처리된다 |

**기대 결과**
- trim 없이 " tomsmith" 그대로 전송되어 인증에 실패한다
- 에러 메시지 "Your username is invalid!"가 표시된다
- 두 필드가 모두 초기화된다

---

### TC-LOGIN-008

- **제목**: Username 17자(최댓값+1) 입력 시 입력 차단 또는 오류 처리
- **Priority**: P1
- **Platform**: Both
- **연관 FR**: FR-2
- **연관 AC**: US-002-AC-01
- **테스트 유형**: Boundary
- **Tags**: regression, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태
- 로그아웃 상태 (세션 없음)

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Username 필드에 17자 문자열("12345678901234567")을 붙여넣기 시도한다 | 입력 시도된다 |
| 3 | 필드에 실제 입력된 문자 수를 확인한다 | 최대 16자까지만 입력된다 |

**기대 결과**
- Username 필드에 최대 16자까지만 입력 가능하며, 17번째 문자부터는 입력이 차단된다
- 또는, 17자 입력 후 "Login" 클릭 시 "최대 입력 길이(16자)를 초과했습니다" 에러 메시지가 표시된다

---

### TC-LOGIN-009

- **제목**: 로그인 실패 후 Username과 Password 필드 모두 초기화 확인
- **Priority**: P1
- **Platform**: Both
- **연관 FR**: FR-2
- **연관 AC**: US-002-AC-02
- **테스트 유형**: Negative
- **Tags**: regression, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태
- 로그아웃 상태 (세션 없음)

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Username 필드에 "wronguser"를 입력한다 | 입력된다 |
| 3 | Password 필드에 "wrongpassword"를 입력한다 | 입력된다 |
| 4 | "Login" 버튼을 클릭한다 | 로그인 실패 처리된다 |
| 5 | 에러 메시지 표시 후 Username 필드의 값을 확인한다 | 빈 문자열("")이다 |
| 6 | Password 필드의 값을 확인한다 | 빈 문자열("")이다 |

**기대 결과**
- 로그인 실패 후 Username 필드와 Password 필드가 모두 빈 값으로 초기화된다
- 이전에 입력한 "wronguser"와 "wrongpassword" 값이 필드에 남아 있지 않는다

---

## FR-3: 잘못된 password로 로그인 실패

---

### TC-LOGIN-010

- **제목**: 유효한 username에 잘못된 password 입력 시 에러 메시지 표시
- **Priority**: P0
- **Platform**: Both
- **연관 FR**: FR-3
- **연관 AC**: US-003-AC-01
- **테스트 유형**: Negative
- **Tags**: smoke, regression, auth, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태
- 로그아웃 상태 (세션 없음)

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Username 필드에 "tomsmith"를 입력한다 | 입력된다 |
| 3 | Password 필드에 "wrongpassword"를 입력한다 | 입력된다 |
| 4 | "Login" 버튼을 클릭한다 | 로그인 요청이 처리된다 |

**기대 결과**
- URL이 /login에 머문다
- 에러 메시지 "Your password is invalid!"가 화면에 표시된다
- Username 필드와 Password 필드가 모두 빈 값으로 초기화된다

---

### TC-LOGIN-011

- **제목**: 대소문자 변형 password 입력 시 로그인 실패
- **Priority**: P1
- **Platform**: Both
- **연관 FR**: FR-3
- **연관 AC**: US-003-AC-01
- **테스트 유형**: Negative
- **Tags**: regression, auth, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태
- 로그아웃 상태 (세션 없음)

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Username 필드에 "tomsmith"를 입력한다 | 입력된다 |
| 3 | Password 필드에 "supersecretpassword!"를 입력한다 (소문자 변형) | 입력된다 |
| 4 | "Login" 버튼을 클릭한다 | 로그인 요청이 처리된다 |

**기대 결과**
- URL이 /login에 머문다
- 에러 메시지 "Your password is invalid!"가 표시된다 (대소문자 구분 적용)
- 두 필드가 모두 초기화된다

---

### TC-LOGIN-012

- **제목**: password 앞뒤 공백 포함 입력 시 로그인 실패 (trim 없음)
- **Priority**: P1
- **Platform**: Both
- **연관 FR**: FR-3
- **연관 AC**: US-003-AC-01
- **테스트 유형**: Negative
- **Tags**: regression, auth, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태
- 로그아웃 상태 (세션 없음)

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Username 필드에 "tomsmith"를 입력한다 | 입력된다 |
| 3 | Password 필드에 " SuperSecretPassword!"(앞에 공백 1개 포함)를 입력한다 | 공백 포함 값이 입력된다 |
| 4 | "Login" 버튼을 클릭한다 | 로그인 요청이 처리된다 |

**기대 결과**
- trim 없이 " SuperSecretPassword!" 그대로 전송되어 인증에 실패한다
- 에러 메시지 "Your password is invalid!"가 표시된다
- 두 필드가 모두 초기화된다

---

### TC-LOGIN-013

- **제목**: Password 17자(최댓값+1) 입력 시 입력 차단 또는 오류 처리
- **Priority**: P1
- **Platform**: Both
- **연관 FR**: FR-3
- **연관 AC**: US-003-AC-01
- **테스트 유형**: Boundary
- **Tags**: regression, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태
- 로그아웃 상태 (세션 없음)

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Username 필드에 "tomsmith"를 입력한다 | 입력된다 |
| 3 | Password 필드에 17자 문자열("aaaaaaaaaaaaaaaaa")을 붙여넣기 시도한다 | 입력 시도된다 |
| 4 | 필드에 실제 입력된 문자 수를 확인한다 | 최대 16자까지만 입력된다 |

**기대 결과**
- Password 필드에 최대 16자까지만 입력 가능하며, 17번째 문자부터는 입력이 차단된다
- 또는, 17자 입력 후 "Login" 클릭 시 "최대 입력 길이(16자)를 초과했습니다" 에러 메시지가 표시된다

---

### TC-LOGIN-014

- **제목**: Password 필드 입력값 마스킹(type=password) 적용 확인
- **Priority**: P0
- **Platform**: Both
- **연관 FR**: FR-3
- **연관 AC**: US-003-AC-01
- **테스트 유형**: Positive
- **Tags**: smoke, security, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Password 필드에 "SuperSecretPassword!"를 입력한다 | 입력값이 마스킹(●●●)으로 표시된다 |
| 3 | Password 필드의 type 속성을 확인한다 | type="password"가 적용되어 있다 |

**기대 결과**
- Password 필드의 HTML type 속성이 "password"이다
- 화면에 입력한 패스워드 문자가 평문으로 노출되지 않고 마스킹 처리된다

---

## FR-4: 로그아웃

---

### TC-LOGIN-015

- **제목**: /secure 페이지에서 로그아웃 성공 후 로그인 페이지로 이동
- **Priority**: P0
- **Platform**: Both
- **연관 FR**: FR-4
- **연관 AC**: US-004-AC-01
- **테스트 유형**: Positive
- **Tags**: smoke, regression, auth, automatable

**전제조건**
- 유효한 자격증명(tomsmith / SuperSecretPassword!)으로 로그인하여 /secure 페이지에 있는 상태

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | /secure 페이지에서 "Logout" 버튼을 클릭한다 | 로그아웃 요청이 처리된다 |

**기대 결과**
- 로그인 페이지(/login)로 리다이렉트된다
- 화면에 "You logged out of the secure area!" 메시지가 표시된다
- 세션이 종료되어 다시 로그인이 필요한 상태가 된다

---

### TC-LOGIN-016

- **제목**: 로그아웃 후 뒤로 가기 버튼으로 /secure 페이지 재접근 불가 확인
- **Priority**: P0
- **Platform**: Both
- **연관 FR**: FR-4
- **연관 AC**: US-004-AC-02
- **테스트 유형**: Negative
- **Tags**: smoke, regression, auth, security, automatable

**전제조건**
- 유효한 자격증명으로 로그인하여 /secure 페이지에 방문한 이력이 있는 상태
- 로그아웃을 완료하여 로그인 페이지에 있는 상태

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | 로그아웃 완료 후 브라우저 뒤로 가기 버튼을 클릭한다 | 뒤로 가기 요청이 처리된다 |
| 2 | 이동한 페이지의 URL을 확인한다 | /login 페이지에 위치한다 |
| 3 | 화면에 /secure 페이지 내용이 표시되는지 확인한다 | /secure 페이지 내용이 보이지 않는다 |

**기대 결과**
- /secure 페이지에 접근되지 않고 /login 페이지로 리다이렉트된다
- /secure 페이지 내용이 캐시로 표시되지 않는다

---

### TC-LOGIN-017

- **제목**: 로그아웃 후 /secure 페이지 URL 직접 입력 시 로그인 페이지로 리다이렉트
- **Priority**: P0
- **Platform**: Both
- **연관 FR**: FR-4
- **연관 AC**: US-004-AC-02
- **테스트 유형**: Negative
- **Tags**: smoke, regression, auth, security, automatable

**전제조건**
- 유효한 자격증명으로 로그인 후 로그아웃을 완료한 상태

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | 주소창에 https://the-internet.herokuapp.com/secure 를 직접 입력하고 이동한다 | URL 이동 요청이 처리된다 |
| 2 | 이동한 페이지의 URL을 확인한다 | /login 페이지에 위치한다 |

**기대 결과**
- /secure 페이지가 표시되지 않고 /login 페이지로 리다이렉트된다
- 로그아웃 상태에서 보호된 페이지에 직접 접근이 차단된다

---

### TC-LOGIN-018

- **제목**: 세션 만료(5분 비활성화) 후 /secure 페이지 접근 시 로그인 페이지로 리다이렉트
- **Priority**: P0
- **Platform**: Both
- **연관 FR**: FR-4
- **연관 AC**: US-004-AC-02
- **테스트 유형**: Negative
- **Tags**: regression, auth, security, manual-only

**전제조건**
- 유효한 자격증명으로 로그인하여 /secure 페이지에 있는 상태
- 마지막 사용자 활동으로부터 5분 이상 대기 가능한 환경

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | /secure 페이지에서 5분 동안 아무 동작을 하지 않고 대기한다 | 세션 만료 타이머가 작동한다 |
| 2 | 5분 경과 후 페이지를 새로고침하거나 /secure 내 링크를 클릭한다 | 세션 만료가 감지된다 |

**기대 결과**
- 세션이 만료되어 /login 페이지로 리다이렉트된다
- 재로그인 없이 /secure 페이지에 접근할 수 없다

---

## FR-5: 필수 입력 검증

---

### TC-LOGIN-019

- **제목**: Username과 Password 모두 비어 있을 때 커스텀 에러 메시지 표시
- **Priority**: P1
- **Platform**: Both
- **연관 FR**: FR-5
- **연관 AC**: US-005-AC-01
- **테스트 유형**: Negative
- **Tags**: regression, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태
- Username 필드와 Password 필드가 모두 빈 상태

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | 어떤 필드도 입력하지 않고 "Login" 버튼을 클릭한다 | 입력 유효성 검사가 실행된다 |

**기대 결과**
- 로그인이 진행되지 않는다 (서버로 요청이 전송되지 않는다)
- 클라이언트 커스텀 에러 메시지가 표시된다
- 에러 메시지는 한국어 및 영어로 동시 표시된다

---

### TC-LOGIN-020

- **제목**: Username만 비어 있을 때 Username 필수 입력 에러 메시지 표시
- **Priority**: P1
- **Platform**: Both
- **연관 FR**: FR-5
- **연관 AC**: US-005-AC-02
- **테스트 유형**: Negative
- **Tags**: regression, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Username 필드는 비워 두고 Password 필드에 "anypassword"를 입력한다 | Password 필드에만 값이 입력된다 |
| 3 | "Login" 버튼을 클릭한다 | 입력 유효성 검사가 실행된다 |

**기대 결과**
- 로그인이 진행되지 않는다
- Username 필수 입력에 대한 클라이언트 커스텀 에러 메시지가 표시된다
- 에러 메시지는 한국어 및 영어로 동시 표시된다

---

### TC-LOGIN-021

- **제목**: Password만 비어 있을 때 Password 필수 입력 에러 메시지 표시
- **Priority**: P1
- **Platform**: Both
- **연관 FR**: FR-5
- **연관 AC**: US-005-AC-03
- **테스트 유형**: Negative
- **Tags**: regression, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Username 필드에 "tomsmith"를 입력하고 Password 필드는 비워 둔다 | Username 필드에만 값이 입력된다 |
| 3 | "Login" 버튼을 클릭한다 | 입력 유효성 검사가 실행된다 |

**기대 결과**
- 로그인이 진행되지 않는다
- Password 필수 입력에 대한 클라이언트 커스텀 에러 메시지가 표시된다
- 에러 메시지는 한국어 및 영어로 동시 표시된다

---

## 보안 테스트

---

### TC-LOGIN-022

- **제목**: Username 필드 XSS 스크립트 입력 시 실행 차단 확인
- **Priority**: P1
- **Platform**: Both
- **연관 FR**: FR-2
- **연관 AC**: US-002-AC-01
- **테스트 유형**: Security
- **Tags**: security, regression, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Username 필드에 `<script>alert('xss')</script>`를 입력한다 | 스크립트 문자열이 입력된다 |
| 3 | Password 필드에 "anypassword"를 입력한다 | 입력된다 |
| 4 | "Login" 버튼을 클릭한다 | 요청이 처리된다 |

**기대 결과**
- 브라우저 팝업(alert)이 실행되지 않는다
- 스크립트가 DOM에 실행 가능한 형태로 삽입되지 않는다
- 에러 메시지 "Your username is invalid!"가 표시되거나 입력이 거부된다

---

### TC-LOGIN-023

- **제목**: Password 필드 XSS 스크립트 입력 시 실행 차단 확인
- **Priority**: P1
- **Platform**: Both
- **연관 FR**: FR-3
- **연관 AC**: US-003-AC-01
- **테스트 유형**: Security
- **Tags**: security, regression, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Username 필드에 "tomsmith"를 입력한다 | 입력된다 |
| 3 | Password 필드에 `<script>alert('xss')</script>`를 입력한다 | 스크립트 문자열이 입력된다 |
| 4 | "Login" 버튼을 클릭한다 | 요청이 처리된다 |

**기대 결과**
- 브라우저 팝업(alert)이 실행되지 않는다
- 스크립트가 DOM에 실행 가능한 형태로 삽입되지 않는다
- 에러 메시지 "Your password is invalid!"가 표시되거나 입력이 거부된다

---

### TC-LOGIN-024

- **제목**: Username 필드 SQL Injection 입력 시 인증 우회 차단 확인
- **Priority**: P1
- **Platform**: Both
- **연관 FR**: FR-2
- **연관 AC**: US-002-AC-01
- **테스트 유형**: Security
- **Tags**: security, regression, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Username 필드에 `' OR '1'='1`를 입력한다 | 입력된다 |
| 3 | Password 필드에 `' OR '1'='1`를 입력한다 | 입력된다 |
| 4 | "Login" 버튼을 클릭한다 | 요청이 처리된다 |

**기대 결과**
- SQL Injection 구문으로 인증이 우회되지 않는다
- /secure 페이지로 이동하지 않는다
- 에러 메시지 "Your username is invalid!" 또는 로그인 실패 메시지가 표시된다

---

### TC-LOGIN-025

- **제목**: 연속 10회 로그인 실패(Brute-force) 시 방어 동작 확인
- **Priority**: P1
- **Platform**: Both
- **연관 FR**: FR-2
- **연관 AC**: US-002-AC-01
- **테스트 유형**: Security
- **Tags**: security, regression, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태
- 로그아웃 상태 (세션 없음)

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | Username 필드에 "wronguser1", Password 필드에 "wrongpass1"을 입력하고 "Login" 버튼을 클릭한다 | 1회 로그인 실패 처리 |
| 2 | 1번 단계를 다른 잘못된 자격증명("wronguser2"/"wrongpass2" ~ "wronguser10"/"wrongpass10")으로 반복하여 총 10회 로그인 실패를 발생시킨다 | 각 시도마다 실패 처리 |
| 3 | 10회 실패 후 시스템의 응답을 확인한다 | 방어 동작이 감지된다 |

**기대 결과**
- 요청 차단, 일시적 잠금, CAPTCHA 표시, 또는 응답 지연 중 하나 이상의 Brute-force 방어 동작이 나타난다
- 10회 이후에도 정상 속도로 계속 로그인 시도가 허용되지 않는다

---

### TC-LOGIN-026

- **제목**: 에러 메시지 한국어/영어 동시 표시 확인
- **Priority**: P1
- **Platform**: Both
- **연관 FR**: FR-2, FR-3
- **연관 AC**: US-002-AC-01, US-003-AC-01
- **테스트 유형**: Negative
- **Tags**: regression, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Username 필드에 "invaliduser"를 입력하고 Password 필드에 "wrongpassword"를 입력한다 | 입력된다 |
| 3 | "Login" 버튼을 클릭한다 | 로그인 실패 처리 |
| 4 | 화면에 표시된 에러 메시지 텍스트를 확인한다 | 에러 메시지가 표시된다 |

**기대 결과**
- 에러 메시지에 한국어 텍스트와 영어 텍스트가 모두 포함되어 표시된다
- 두 언어 중 하나만 단독으로 표시되지 않는다

---

## 모바일 전용 테스트

---

### TC-LOGIN-027

- **제목**: 모바일 뷰포트(390px)에서 로그인 폼 레이아웃 정상 표시 확인
- **Priority**: P1
- **Platform**: Mobile
- **연관 FR**: FR-1
- **연관 AC**: US-001-AC-01
- **테스트 유형**: Positive
- **Tags**: regression, automatable

**전제조건**
- Playwright 모바일 에뮬레이션(iPhone 14: 390×844) 환경 설정 완료
- 로그인 페이지에 접근 가능한 상태

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | 모바일 뷰포트(390×844)로 https://the-internet.herokuapp.com/login 에 접근한다 | 모바일 레이아웃의 로그인 페이지가 표시된다 |
| 2 | Username 필드, Password 필드, "Login" 버튼이 모두 화면 내에 표시되는지 확인한다 | 세 요소가 모두 스크롤 없이 또는 자연스러운 스크롤 범위 내에 표시된다 |
| 3 | Username 필드를 탭하여 가상 키보드가 나타난 후 "Login" 버튼이 가려지는지 확인한다 | 가상 키보드 표시 후 레이아웃 상태를 확인한다 |

**기대 결과**
- 390×844 뷰포트에서 로그인 폼 요소가 잘리거나 겹치지 않고 표시된다
- 가상 키보드 표시 시 "Login" 버튼이 완전히 가려지지 않거나 스크롤하여 접근 가능하다

---

### TC-LOGIN-028

- **제목**: 모바일 가로 회전(Landscape) 뷰포트에서 로그인 폼 정상 표시 확인
- **Priority**: P2
- **Platform**: Mobile
- **연관 FR**: FR-1
- **연관 AC**: US-001-AC-01
- **테스트 유형**: Positive
- **Tags**: regression, automatable

**전제조건**
- Playwright 모바일 에뮬레이션 가로 뷰포트(844×390) 환경 설정 완료

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | 모바일 가로 뷰포트(844×390)로 https://the-internet.herokuapp.com/login 에 접근한다 | 가로 방향 레이아웃의 로그인 페이지가 표시된다 |
| 2 | Username 필드, Password 필드, "Login" 버튼이 화면 내에 표시되는지 확인한다 | 세 요소가 모두 접근 가능한 범위 내에 표시된다 |

**기대 결과**
- 가로 방향 뷰포트에서 레이아웃이 깨지지 않고 정상 표시된다
- 모든 폼 요소에 접근 가능하다

---

### TC-LOGIN-029

- **제목**: 웹 Tab 키보드 내비게이션으로 포커스 이동 순서 확인
- **Priority**: P2
- **Platform**: Web
- **연관 FR**: FR-1
- **연관 AC**: US-001-AC-01
- **테스트 유형**: Positive
- **Tags**: regression, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태 (Chrome 1920px)

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Tab 키를 눌러 포커스를 이동한다 | Username 필드로 포커스가 이동한다 |
| 3 | Tab 키를 다시 한 번 누른다 | Password 필드로 포커스가 이동한다 |
| 4 | Tab 키를 다시 한 번 누른다 | "Login" 버튼으로 포커스가 이동한다 |
| 5 | Enter 키를 누른다 | "Login" 버튼이 클릭된다 |

**기대 결과**
- Tab 키로 Username → Password → Login 버튼 순서로 포커스가 이동한다
- Enter 키로 Login 버튼이 트리거된다

---

### TC-LOGIN-030

- **제목**: 네트워크 오프라인 상태에서 로그인 시도 시 에러 처리 확인
- **Priority**: P2
- **Platform**: Both
- **연관 FR**: FR-1
- **테스트 유형**: Negative
- **Tags**: regression, automatable

**전제조건**
- 로그인 페이지에 접근 가능한 상태
- Playwright 네트워크 인터셉트(`route`)를 통한 오프라인 시뮬레이션 준비

**Steps**

| 번호 | 실행 단계 | 기대 결과 |
|------|-----------|-----------|
| 1 | https://the-internet.herokuapp.com/login 에 접근한다 | 로그인 페이지가 표시된다 |
| 2 | Playwright route를 통해 네트워크를 오프라인 상태로 차단한다 | 네트워크 요청이 차단된다 |
| 3 | Username 필드에 "tomsmith", Password 필드에 "SuperSecretPassword!"를 입력하고 "Login" 버튼을 클릭한다 | 로그인 요청이 차단된다 |

**기대 결과**
- 에러 메시지 또는 네트워크 오류 안내가 화면에 표시된다
- 앱이 크래시되거나 무한 로딩 상태에 빠지지 않는다

---

## 부록: 테스트 데이터 요약

| 구분 | 값 | 설명 |
|------|----|------|
| 유효 username | tomsmith | 등록된 계정 |
| 유효 password | SuperSecretPassword! | 정확한 패스워드 |
| 무효 username (미존재) | invaliduser | 등록되지 않은 계정 |
| 무효 username (대소문자 변형) | TomSmith | 대소문자 구분 테스트 |
| 무효 username (앞 공백) | " tomsmith" | trim 없음 검증 |
| 무효 password (오타) | wrongpassword | 잘못된 패스워드 |
| 무효 password (소문자 변형) | supersecretpassword! | 대소문자 구분 테스트 |
| 무효 password (앞 공백) | " SuperSecretPassword!" | trim 없음 검증 |
| 경계값 username (max) | 1234567890123456 | 16자 (최댓값) |
| 경계값 username (max+1) | 12345678901234567 | 17자 (초과) |
| 경계값 password (max) | aaaaaaaaaaaaaaaa | 16자 (최댓값) |
| 경계값 password (max+1) | aaaaaaaaaaaaaaaaa | 17자 (초과) |
| XSS 페이로드 | `<script>alert('xss')</script>` | XSS 방어 테스트 |
| SQL Injection 페이로드 | `' OR '1'='1` | SQL Injection 방어 테스트 |
