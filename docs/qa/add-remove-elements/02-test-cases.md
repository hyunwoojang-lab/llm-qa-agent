# Add/Remove Elements 기능 테스트케이스

- 대상 URL: https://the-internet.herokuapp.com/add_remove_elements/
- 작성일: 2026-06-19
- 버전: 1.0.0
- 작성자: test-case-author
- 참조 문서: `docs/qa/add-remove-elements/01-analysis.md`, `docs/qa/add-remove-elements/01-ambiguities.md` (모호점 8건 전부 ✅ 해소됨)
- **이번 범위: Web only** (Mobile은 01-analysis.md에서 명시적으로 Out-of-scope 처리됨)
- 테스트 브라우저: Chrome 최신 1종, 단일 데스크톱 해상도 (AMB-005, AMB-006 확정 사양)
- 자동화 도구(예정): Playwright + TypeScript (automation-engineer 단계에서 적용)

---

## Summary

- **총 케이스 수**: 20개 (자동화 대상 20개 + 수동 검증 대상 0개)
- **Priority 분포**: P0 6개 / P1 12개 / P2 2개 (P0 비율 30%)
- **Platform 분포**: Web 20개 (전체)
- **Automatable**: true 20개 / false 0개
  - 본 기능은 순수 클라이언트사이드 jQuery DOM 조작이며 서버 호출, 인증, 시간 경과 대기, 보안 침투 테스트, 육안 디자인 평가가 필요한 요소가 없어 전 케이스가 Playwright로 자동화 가능하다고 판단함.

---

## Coverage Matrix

| AC ID | Covered by (TC ID) | 비고 |
|---|---|---|
| US-001-AC-01 | TC-ARE-001, TC-ARE-002, TC-ARE-019 | Positive(001), Negative/baseline(002), 키보드 접근성(019) |
| US-001-AC-02 | TC-ARE-003, TC-ARE-004 | Positive(003), Boundary 상한 10개(004). **Negative 케이스 없음** — 입력 필드가 없는 단일 긍정 동작(추가 시 N+1, 마지막 위치)이라 무효 클래스가 성립하지 않음(01-analysis.md EC-01 비고와 동일 사유) |
| US-001-AC-03 | TC-ARE-005, TC-ARE-006, TC-ARE-007 | Positive(더블클릭 005), Boundary(10회 006), 한계 테스트(50회 007, P2). **Negative 케이스 없음** — 연타 자체가 유효 클래스로만 존재(AMB-002 해소) |
| US-002-AC-01 | TC-ARE-008, TC-ARE-009, TC-ARE-020 | Positive(008), Negative/state(009, 클릭 대상 없음), 키보드 접근성(020) |
| US-002-AC-02 | TC-ARE-010, TC-ARE-012 | Positive(010, 사양대로 동작 확인), Negative(012, "클릭한 버튼이 즉시 삭제된다"는 통념 반증) |
| US-002-AC-03 | TC-ARE-011, TC-ARE-012, TC-ARE-014 | Positive(011, 사양대로 동작 확인), Negative(012, 통념 반증 공유), 추가 Positive(014, 첫 번째 클릭 시 우연한 일치) |
| US-002-AC-04 | TC-ARE-013 | 0개 상태에서 클릭 대상 부재 확인(State/Negative 성격) |
| US-003-AC-01 | TC-ARE-015, TC-ARE-016 | Positive(015, 새로고침 시 초기화), Negative(016, 이전 카운트 이어지지 않음) |
| US-003-AC-02 | TC-ARE-017, TC-ARE-018 | Positive(017, 새 탭 초기화), Negative(018, 탭 간 상태 미공유) |

분석 문서의 US-001-AC-01~03, US-002-AC-01~04, US-003-AC-01~02 총 9개 AC가 모두 1개 이상의 케이스로 커버됨. 커버되지 않은 AC 없음.

---

## 자동화 대상 테스트 케이스

### TC-ARE-001 — Add Element 버튼 1회 클릭 시 Delete 버튼 1개가 추가됨

- **Priority**: P0
- **Platform**: Web
- **Covers**: US-001-AC-01
- **Automatable**: true
- **Tags**: smoke, add-element, regression
- **Preconditions**: 페이지에 처음 접속한 직후이며 `#elements` 컨테이너가 비어 있음(Delete 버튼 0개)

**Steps**

| # | 액션 | Data | Expected |
|---|---|---|---|
| 1 | 페이지에 접속한다 | `url: https://the-internet.herokuapp.com/add_remove_elements/` | `#elements` 컨테이너 내 `button.added-manually` 엘리먼트 개수가 0개임 |
| 2 | Add Element 버튼을 1회 클릭한다 | `target: button[onclick='addElement()']` | `#elements` 컨테이너 내 텍스트가 "Delete"이고 class가 "added-manually"인 button 엘리먼트가 정확히 1개 존재함 |

- **Postconditions**: `#elements` 컨테이너에 Delete 버튼 1개가 존재하는 상태로 종료됨

---

### TC-ARE-002 — Add Element 버튼을 클릭하지 않으면 Delete 버튼이 생성되지 않음

- **Priority**: P2
- **Platform**: Web
- **Covers**: US-001-AC-01
- **Automatable**: true
- **Tags**: add-element, negative, baseline
- **Preconditions**: 페이지에 처음 접속한 직후 상태

**Steps**

| # | 액션 | Data | Expected |
|---|---|---|---|
| 1 | 페이지에 접속한다 | `url: https://the-internet.herokuapp.com/add_remove_elements/` | `#elements` 컨테이너가 비어 있음(자식 엘리먼트 0개) |
| 2 | Add Element 버튼을 클릭하지 않고 5초 대기한다 | `wait_ms: 5000` | `#elements` 컨테이너 내 `button.added-manually` 엘리먼트 개수가 여전히 0개임(자동 생성되는 버튼 없음) |

- **Postconditions**: `#elements` 컨테이너는 비어있는 상태로 유지됨

---

### TC-ARE-003 — Delete 버튼 1개 존재 상태에서 Add Element 클릭 시 2개로 증가하고 새 버튼이 마지막 위치에 추가됨

- **Priority**: P1
- **Platform**: Web
- **Covers**: US-001-AC-02
- **Automatable**: true
- **Tags**: add-element, regression
- **Preconditions**: Add Element 버튼을 1회 클릭하여 Delete 버튼 1개가 존재하는 상태

**Steps**

| # | 액션 | Data | Expected |
|---|---|---|---|
| 1 | Add Element 버튼을 1회 클릭하여 사전 조건을 만든다 | `clicks: 1` | `#elements` 내 Delete 버튼이 1개 존재함 |
| 2 | Add Element 버튼을 다시 1회 클릭한다 | `clicks: 1` | `#elements` 내 Delete 버튼 개수가 2개가 되고, 새로 추가된 버튼은 DOM 순서상 마지막(2번째) 위치에 존재함 |

- **Postconditions**: `#elements` 컨테이너에 Delete 버튼 2개가 순서대로 존재함

---

### TC-ARE-004 — Delete 버튼 9개 존재 상태에서 Add Element 클릭 시 10개로 증가함 (소규모 상한 경계값)

- **Priority**: P1
- **Platform**: Web
- **Covers**: US-001-AC-02
- **Automatable**: true
- **Tags**: add-element, boundary, regression
- **Preconditions**: Add Element 버튼을 9회 클릭하여 Delete 버튼 9개가 존재하는 상태

**Steps**

| # | 액션 | Data | Expected |
|---|---|---|---|
| 1 | Add Element 버튼을 9회 클릭하여 사전 조건을 만든다 | `clicks: 9` | `#elements` 내 Delete 버튼이 9개 존재함 |
| 2 | Add Element 버튼을 1회 추가로 클릭한다 | `clicks: 1` | `#elements` 내 Delete 버튼 개수가 정확히 10개가 됨 |

- **Postconditions**: `#elements` 컨테이너에 Delete 버튼 10개가 존재함

---

### TC-ARE-005 — Add Element 버튼 더블클릭(2회 연타) 시 정확히 2개의 Delete 버튼이 추가됨

- **Priority**: P1
- **Platform**: Web
- **Covers**: US-001-AC-03
- **Automatable**: true
- **Tags**: add-element, regression
- **Preconditions**: 페이지에 처음 접속한 직후 상태(Delete 버튼 0개)

**Steps**

| # | 액션 | Data | Expected |
|---|---|---|---|
| 1 | 페이지에 접속한다 | `url: https://the-internet.herokuapp.com/add_remove_elements/` | `#elements` 컨테이너 내 Delete 버튼이 0개임 |
| 2 | Add Element 버튼을 더블클릭(빠르게 연속 2회 클릭)한다 | `clicks: 2, interval_ms: 50` | `#elements` 내 Delete 버튼 개수가 정확히 2개가 됨(디바운스 처리 없이 클릭 횟수만큼 누적됨, AMB-002 확정 사양) |

- **Postconditions**: `#elements` 컨테이너에 Delete 버튼 2개가 존재함

---

### TC-ARE-006 — Add Element 버튼 10회 연타 시 정확히 10개의 Delete 버튼이 추가됨

- **Priority**: P1
- **Platform**: Web
- **Covers**: US-001-AC-03
- **Automatable**: true
- **Tags**: add-element, boundary, regression
- **Preconditions**: 페이지에 처음 접속한 직후 상태(Delete 버튼 0개)

**Steps**

| # | 액션 | Data | Expected |
|---|---|---|---|
| 1 | 페이지에 접속한다 | `url: https://the-internet.herokuapp.com/add_remove_elements/` | `#elements` 컨테이너 내 Delete 버튼이 0개임 |
| 2 | Add Element 버튼을 가능한 빠른 속도로 연속 10회 클릭한다 | `clicks: 10, interval_ms: 50` | `#elements` 내 Delete 버튼 개수가 정확히 10개가 됨 |

- **Postconditions**: `#elements` 컨테이너에 Delete 버튼 10개가 존재함

---

### TC-ARE-007 — Add Element 버튼 50회 연타 시 정확히 50개의 Delete 버튼이 추가됨 (가벼운 한계 테스트)

- **Priority**: P2
- **Platform**: Web
- **Covers**: US-001-AC-03
- **Automatable**: true
- **Tags**: add-element, boundary, limit-test
- **Preconditions**: 페이지에 처음 접속한 직후 상태(Delete 버튼 0개)

**Steps**

| # | 액션 | Data | Expected |
|---|---|---|---|
| 1 | 페이지에 접속한다 | `url: https://the-internet.herokuapp.com/add_remove_elements/` | `#elements` 컨테이너 내 Delete 버튼이 0개임 |
| 2 | Add Element 버튼을 연속 50회 클릭한다 | `clicks: 50, interval_ms: 20` | `#elements` 내 Delete 버튼 개수가 정확히 50개가 되며, 페이지 렌더링이 깨지지 않음 |

- **Postconditions**: `#elements` 컨테이너에 Delete 버튼 50개가 존재함

---

### TC-ARE-008 — Delete 버튼 1개 존재 상태에서 클릭 시 버튼이 제거되어 0개가 됨

- **Priority**: P0
- **Platform**: Web
- **Covers**: US-002-AC-01
- **Automatable**: true
- **Tags**: smoke, delete-element, regression
- **Preconditions**: Add Element 버튼을 1회 클릭하여 Delete 버튼 1개가 존재하는 상태

**Steps**

| # | 액션 | Data | Expected |
|---|---|---|---|
| 1 | Add Element 버튼을 1회 클릭하여 사전 조건을 만든다 | `clicks: 1` | `#elements` 내 Delete 버튼이 정확히 1개 존재함 |
| 2 | 존재하는 유일한 Delete 버튼을 클릭한다 | `target_index: 0` | `#elements` 내 Delete 버튼 개수가 0개가 됨 |

- **Postconditions**: `#elements` 컨테이너가 비어 있는 상태로 종료됨

---

### TC-ARE-009 — Delete 버튼이 0개인 상태에서는 클릭 가능한 Delete 버튼이 화면에 존재하지 않음

- **Priority**: P1
- **Platform**: Web
- **Covers**: US-002-AC-01
- **Automatable**: true
- **Tags**: delete-element, negative, state
- **Preconditions**: 페이지에 처음 접속한 직후 상태(Delete 버튼 0개, Add Element 버튼을 클릭한 적 없음)

**Steps**

| # | 액션 | Data | Expected |
|---|---|---|---|
| 1 | 페이지에 접속한다 | `url: https://the-internet.herokuapp.com/add_remove_elements/` | `#elements` 컨테이너 내 `button.added-manually` 셀렉터로 조회되는 엘리먼트 개수가 0개임 |
| 2 | `#elements` 컨테이너 내에서 Delete 텍스트를 가진 버튼을 탐색한다 | `selector: #elements button.added-manually` | 조회 결과가 0개이며, 클릭 가능한 Delete 버튼이 DOM 상에 존재하지 않음이 확인됨 |

- **Postconditions**: `#elements` 컨테이너는 비어 있는 상태로 유지됨

---

### TC-ARE-010 — Delete 버튼 3개 존재 상태에서 마지막(3번째) 버튼을 클릭하면 첫 번째 버튼이 삭제됨

> 핵심 사양 검증(AMB-001 확정): 클릭한 버튼이 아니라 항상 화면상 첫 번째로 추가된 버튼이 삭제됨

- **Priority**: P0
- **Platform**: Web
- **Covers**: US-002-AC-02
- **Automatable**: true
- **Tags**: delete-element, regression, known-behavior
- **Preconditions**: Add Element 버튼을 3회 클릭하여 Delete 버튼 3개가 추가된 순서대로 존재하는 상태

**Steps**

| # | 액션 | Data | Expected |
|---|---|---|---|
| 1 | Add Element 버튼을 3회 클릭하여 사전 조건을 만든다 | `clicks: 3` | `#elements` 내 Delete 버튼이 순서대로(1번째, 2번째, 3번째) 3개 존재함 |
| 2 | 화면상 마지막(3번째, 가장 최근에 추가된) Delete 버튼을 클릭한다 | `target_index: 2` | `#elements` 내 Delete 버튼 개수가 2개로 감소함. 남아있는 버튼은 클릭 전 기준 2번째와 3번째 버튼이며, 클릭한 3번째 버튼은 제거되지 않고 화면에 남아 있음. 클릭 전 1번째(가장 먼저 추가된) 버튼이 실제로 제거됨 |

- **Postconditions**: `#elements` 컨테이너에 Delete 버튼 2개가 남아 있으며, 클릭했던 버튼은 여전히 존재함

---

### TC-ARE-011 — Delete 버튼 3개 존재 상태에서 중간(2번째) 버튼을 클릭하면 첫 번째 버튼이 삭제됨

> 핵심 사양 검증(AMB-001 확정): 클릭한 버튼이 아니라 항상 화면상 첫 번째로 추가된 버튼이 삭제됨

- **Priority**: P0
- **Platform**: Web
- **Covers**: US-002-AC-03
- **Automatable**: true
- **Tags**: delete-element, regression, known-behavior
- **Preconditions**: Add Element 버튼을 3회 클릭하여 Delete 버튼 3개가 추가된 순서대로 존재하는 상태

**Steps**

| # | 액션 | Data | Expected |
|---|---|---|---|
| 1 | Add Element 버튼을 3회 클릭하여 사전 조건을 만든다 | `clicks: 3` | `#elements` 내 Delete 버튼이 순서대로(1번째, 2번째, 3번째) 3개 존재함 |
| 2 | 화면상 중간(2번째) Delete 버튼을 클릭한다 | `target_index: 1` | `#elements` 내 Delete 버튼 개수가 2개로 감소함. 클릭한 2번째 버튼은 제거되지 않고 화면에 남아 있음. 클릭 전 1번째(가장 먼저 추가된) 버튼이 실제로 제거됨 |

- **Postconditions**: `#elements` 컨테이너에 Delete 버튼 2개가 남아 있으며, 클릭했던 2번째 버튼은 여전히 존재함

---

### TC-ARE-012 — 통념 반증: 동일한 마지막 버튼을 반복 클릭해도 클릭한 버튼이 즉시 삭제되지 않고 항상 첫 번째 버튼이 먼저 삭제됨

> Negative 케이스: "내가 클릭한 버튼이 삭제된다"는 일반적 UI 통념이 본 페이지에서는 거짓임을 반복 클릭으로 명시적으로 반증한다 (AMB-001 확정 사양)

- **Priority**: P0
- **Platform**: Web
- **Covers**: US-002-AC-02, US-002-AC-03
- **Automatable**: true
- **Tags**: delete-element, negative, regression, known-behavior
- **Preconditions**: Add Element 버튼을 5회 클릭하여 Delete 버튼 5개가 추가된 순서대로 존재하는 상태

**Steps**

| # | 액션 | Data | Expected |
|---|---|---|---|
| 1 | Add Element 버튼을 5회 클릭하여 사전 조건을 만든다 | `clicks: 5` | `#elements` 내 Delete 버튼이 5개 존재함 |
| 2 | 화면상 가장 마지막(5번째) 위치에 있는 Delete 버튼을 클릭한다 | `target_position: last` | 버튼 개수가 4개로 줄고, 클릭했던 버튼(원래 5번째였던 버튼)은 여전히 화면에 남아 있음("클릭한 버튼이 즉시 삭제된다"는 통상적 가정이 거짓임이 확인됨). 제거된 것은 원래 1번째 버튼임 |
| 3 | 동일하게 화면상 가장 마지막 위치에 있는 Delete 버튼(2단계에서 클릭했던 그 버튼)을 다시 클릭한다 | `target_position: last` | 버튼 개수가 3개로 줄고, 직전에 클릭했던 버튼은 여전히 화면에 남아 있음. 제거된 것은 원래 2번째였던 버튼임 |
| 4 | 동일한 버튼을 계속 3회 더 클릭하여(같은 위치, 마지막 버튼) 총 5회 클릭이 누적되도록 한다 | `target_position: last, additional_clicks: 3` | 5회 클릭 후 `#elements` 내 Delete 버튼 개수가 정확히 0개가 되며, 마지막에 제거되는 버튼이 비로소 원래 클릭 대상이었던 버튼(원래 5번째)임 |

- **Postconditions**: `#elements` 컨테이너가 비어 있는 상태로 종료됨

---

### TC-ARE-013 — Delete 버튼이 0개인 상태에서는 클릭 이벤트 자체가 발생할 수 없음 (해당 없음 상태 확인)

- **Priority**: P1
- **Platform**: Web
- **Covers**: US-002-AC-04
- **Automatable**: true
- **Tags**: delete-element, negative, state
- **Preconditions**: Add Element 버튼을 3회 클릭한 뒤 추가된 Delete 버튼 3개를 모두 삭제하여 Delete 버튼 0개 상태를 만듦

**Steps**

| # | 액션 | Data | Expected |
|---|---|---|---|
| 1 | Add Element 버튼을 3회 클릭한 뒤, Delete 버튼을 3회 클릭하여 모두 제거한다 | `add_clicks: 3, delete_clicks: 3` | `#elements` 내 Delete 버튼 개수가 0개가 됨 |
| 2 | `#elements` 컨테이너 내에서 Delete 버튼 존재 여부를 조회한다 | `selector: #elements button.added-manually` | 조회 결과 엘리먼트 개수가 0개이며, 클릭 가능한 대상이 없으므로 Delete 클릭 액션 자체를 수행할 수 없음이 확인됨(에러 발생 없이 정상적으로 "대상 없음" 상태로 처리됨) |

- **Postconditions**: `#elements` 컨테이너는 비어 있는 상태로 유지됨

---

### TC-ARE-014 — Delete 버튼 5개 존재 상태에서 첫 번째 버튼을 클릭하면 클릭한 버튼이 삭제됨 (우연한 일치 검증)

- **Priority**: P1
- **Platform**: Web
- **Covers**: US-002-AC-03
- **Automatable**: true
- **Tags**: delete-element, regression
- **Preconditions**: Add Element 버튼을 5회 클릭하여 Delete 버튼 5개가 추가된 순서대로 존재하는 상태

**Steps**

| # | 액션 | Data | Expected |
|---|---|---|---|
| 1 | Add Element 버튼을 5회 클릭하여 사전 조건을 만든다 | `clicks: 5` | `#elements` 내 Delete 버튼이 5개 존재함 |
| 2 | 화면상 첫 번째(가장 먼저 추가된) Delete 버튼을 클릭한다 | `target_index: 0` | `#elements` 내 Delete 버튼 개수가 4개로 감소하며, 이 경우는 클릭한 버튼과 실제로 제거된 버튼이 동일함(첫 번째 버튼을 클릭했을 때만 클릭 대상과 삭제 대상이 일치하는 우연한 케이스) |

- **Postconditions**: `#elements` 컨테이너에 Delete 버튼 4개가 남아 있음

---

### TC-ARE-015 — Delete 버튼이 존재하는 상태에서 새로고침하면 0개로 초기화됨

- **Priority**: P0
- **Platform**: Web
- **Covers**: US-003-AC-01
- **Automatable**: true
- **Tags**: state-persistence, regression
- **Preconditions**: Add Element 버튼을 5회 클릭하여 Delete 버튼 5개가 존재하는 상태

**Steps**

| # | 액션 | Data | Expected |
|---|---|---|---|
| 1 | Add Element 버튼을 5회 클릭하여 사전 조건을 만든다 | `clicks: 5` | `#elements` 내 Delete 버튼이 5개 존재함 |
| 2 | 브라우저 새로고침(F5 또는 페이지 reload)을 수행한다 | `action: page.reload()` | 페이지 로드 완료 후 `#elements` 컨테이너가 비어 있으며 Delete 버튼 개수가 0개임 |

- **Postconditions**: `#elements` 컨테이너가 비어있는 초기 상태로 복귀함

---

### TC-ARE-016 — 새로고침 후 Add Element를 다시 클릭하면 이전 카운트가 이어지지 않고 1개부터 새로 시작함

- **Priority**: P1
- **Platform**: Web
- **Covers**: US-003-AC-01
- **Automatable**: true
- **Tags**: state-persistence, negative, regression
- **Preconditions**: Add Element 버튼을 7회 클릭하여 Delete 버튼 7개가 존재하는 상태에서 새로고침을 수행한 상태

**Steps**

| # | 액션 | Data | Expected |
|---|---|---|---|
| 1 | Add Element 버튼을 7회 클릭한 뒤 페이지를 새로고침한다 | `clicks: 7, action: page.reload()` | 새로고침 후 `#elements` 내 Delete 버튼 개수가 0개임(이전 7개 상태가 유지되거나 복원되지 않음) |
| 2 | 새로고침 후 Add Element 버튼을 1회 클릭한다 | `clicks: 1` | `#elements` 내 Delete 버튼 개수가 정확히 1개임(이전 세션의 7개에 이어 8개가 되는 것이 아니라, 0에서부터 새로 1개가 생성됨) |

- **Postconditions**: `#elements` 컨테이너에 Delete 버튼 1개만 존재함

---

### TC-ARE-017 — 같은 URL로 새 탭에서 재접속하면 0개로 초기화된 상태로 표시됨

- **Priority**: P1
- **Platform**: Web
- **Covers**: US-003-AC-02
- **Automatable**: true
- **Tags**: state-persistence, regression
- **Preconditions**: 기존 탭에서 Add Element 버튼을 4회 클릭하여 Delete 버튼 4개가 존재하는 상태

**Steps**

| # | 액션 | Data | Expected |
|---|---|---|---|
| 1 | 기존 탭에서 Add Element 버튼을 4회 클릭한다 | `clicks: 4` | 기존 탭의 `#elements` 내 Delete 버튼이 4개 존재함 |
| 2 | 같은 URL로 새 탭(새 브라우저 컨텍스트)을 열어 접속한다 | `url: https://the-internet.herokuapp.com/add_remove_elements/` | 새 탭의 `#elements` 컨테이너가 비어 있으며 Delete 버튼 개수가 0개임 |

- **Postconditions**: 새 탭은 0개 상태, 기존 탭은 4개 상태로 서로 독립적으로 유지됨

---

### TC-ARE-018 — 한 탭에서 추가한 Delete 버튼 상태가 다른 탭/세션에 공유되지 않음

- **Priority**: P1
- **Platform**: Web
- **Covers**: US-003-AC-02
- **Automatable**: true
- **Tags**: state-persistence, negative, regression
- **Preconditions**: 탭 A에서 Add Element 버튼을 6회 클릭하여 Delete 버튼 6개가 존재하는 상태

**Steps**

| # | 액션 | Data | Expected |
|---|---|---|---|
| 1 | 탭 A에서 Add Element 버튼을 6회 클릭한다 | `clicks: 6` | 탭 A의 `#elements` 내 Delete 버튼이 6개 존재함 |
| 2 | 독립된 새 브라우저 컨텍스트(탭 B, 쿠키/세션 미공유)에서 같은 URL에 접속한다 | `url: https://the-internet.herokuapp.com/add_remove_elements/, new_context: true` | 탭 B의 `#elements` 내 Delete 버튼 개수가 0개임(탭 A의 6개 상태가 전혀 반영되지 않음) |
| 3 | 탭 A로 돌아가 `#elements` 상태를 다시 확인한다 | `tab: A` | 탭 A의 `#elements` 내 Delete 버튼 개수는 여전히 6개로 유지됨(탭 B 접속이 탭 A 상태에 영향을 주지 않음) |

- **Postconditions**: 탭 A는 6개 상태, 탭 B는 0개 상태로 서로 독립적으로 유지됨

---

### TC-ARE-019 — 키보드 Tab 키로 Add Element 버튼에 포커스 이동 후 Enter 키로 활성화하여 Delete 버튼이 추가됨

- **Priority**: P1
- **Platform**: Web
- **Covers**: US-001-AC-01
- **Automatable**: true
- **Tags**: accessibility, keyboard, regression
- **Preconditions**: 페이지에 처음 접속한 직후 상태이며 포커스가 body(또는 페이지 최상단)에 있음

**Steps**

| # | 액션 | Data | Expected |
|---|---|---|---|
| 1 | 페이지에 접속한 뒤 Tab 키를 눌러 포커스를 이동시킨다 | `key: Tab` | Add Element 버튼이 키보드 포커스를 받음(해당 엘리먼트가 `document.activeElement`가 됨) |
| 2 | 포커스가 Add Element 버튼에 있는 상태에서 Enter 키를 누른다 | `key: Enter` | `#elements` 내 Delete 버튼 개수가 1개로 증가함(마우스 클릭 없이 키보드만으로 버튼이 활성화됨, AMB-007 확정 사양) |

- **Postconditions**: `#elements` 컨테이너에 Delete 버튼 1개가 존재함

---

### TC-ARE-020 — 키보드 Tab 키로 Delete 버튼에 포커스 이동 후 Space 키로 활성화하여 버튼이 제거됨

- **Priority**: P1
- **Platform**: Web
- **Covers**: US-002-AC-01
- **Automatable**: true
- **Tags**: accessibility, keyboard, regression
- **Preconditions**: Add Element 버튼을 1회 클릭하여 Delete 버튼 1개가 존재하는 상태

**Steps**

| # | 액션 | Data | Expected |
|---|---|---|---|
| 1 | Add Element 버튼을 1회 클릭하여 사전 조건을 만든 뒤, Tab 키를 눌러 포커스를 이동시켜 Delete 버튼에 포커스가 위치하도록 한다 | `clicks: 1, key: Tab` | Delete 버튼이 키보드 포커스를 받음(해당 엘리먼트가 `document.activeElement`가 됨) |
| 2 | 포커스가 Delete 버튼에 있는 상태에서 Space 키를 누른다 | `key: Space` | `#elements` 내 Delete 버튼 개수가 0개로 감소함(마우스 클릭 없이 키보드만으로 버튼이 활성화되어 제거됨, AMB-007 확정 사양) |

- **Postconditions**: `#elements` 컨테이너가 비어 있는 상태로 종료됨

---

## 수동 검증 대상 테스트 케이스

본 기능에는 automatable: false로 분류된 케이스가 없다. 순수 클라이언트사이드 jQuery DOM 조작이며, 서버 호출, 인증, 장시간 대기, 보안 침투 테스트, 디자인 심미성 등 수동 검증이 본질적으로 필요한 요소가 존재하지 않는다.

---

## 자가 검증 결과

- JSON `test_cases` 개수: 20 / JSON `summary.total`: 20 / Markdown Summary 합계: 20 / Markdown 상세 케이스 개수: 20 → **일치**
- 모든 케이스의 `covers`가 비어있지 않음 (전 케이스 1개 이상 AC 보유) → **확인**
- JSON `covers`와 Markdown Coverage Matrix 일치 → **확인**
- 분석 문서의 AC 9개(US-001-AC-01~03, US-002-AC-01~04, US-003-AC-01~02) 전부 1개 이상 케이스로 커버됨 → **확인**
- AC별 Positive/Negative 존재 여부:
  - US-001-AC-01: Positive(001)/Negative(002) 존재
  - US-001-AC-02: Positive(003, 004)만 존재, Negative 없음 — 입력 필드가 없는 단일 긍정 동작이라 무효 클래스 불성립(사유 기록됨)
  - US-001-AC-03: Positive/Boundary(005, 006, 007)만 존재, Negative 없음 — 연타 자체가 유효 클래스로만 존재(AMB-002 사유 기록됨)
  - US-002-AC-01: Positive(008)/Negative(009) 존재
  - US-002-AC-02: Positive(010)/Negative(012) 존재
  - US-002-AC-03: Positive(011, 014)/Negative(012) 존재
  - US-002-AC-04: State/Negative(013) 존재 (이 AC 자체가 "해당 없음 상태" 검증이라 Positive 별도 분리 불필요)
  - US-003-AC-01: Positive(015)/Negative(016) 존재
  - US-003-AC-02: Positive(017)/Negative(018) 존재
- 모든 케이스의 platform이 `["web"]`로 확정 범위 내에 있음 → **확인**
- 모든 테스트 데이터가 구체적 실제 값(클릭 횟수, 인덱스, URL 등)으로 명시됨 → **확인**
- Priority 분포: P0 6개(30%) / P1 12개(60%) / P2 2개(10%) → P0 비율 20~40% 범위 내 **적합**
- automatable: false 케이스 0개이므로 manual_reason/manual-only 태그 해당 없음 → **확인**
- JSON 파싱 가능 여부(쉼표, 따옴표, 이스케이프) → **확인**
