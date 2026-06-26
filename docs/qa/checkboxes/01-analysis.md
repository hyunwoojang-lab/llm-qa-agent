# Checkboxes 기능 QA 분석

대상 페이지: https://the-internet.herokuapp.com/checkboxes
타겟 플랫폼: Web (Mobile N/A)
요구사항 소스: 별도 PRD/유저 스토리 없음. curl로 확인한 실제 HTML/JS 소스가 유일한 요구사항 소스임.

분석 대상 원본 마크업:

```html
<div class="example">
  <h3>Checkboxes</h3>
  <form id='checkboxes'>
    <input type="checkbox"> checkbox 1</br>
    <input type="checkbox" checked> checkbox 2
  </form>
</div>
<script>
var form = document.getElementById('checkboxes');
var checkboxes = form.getElementsByTagName('input');
for (var i=0, len=checkboxes.length; i<len; i++) {
    checkboxes[i].onclick = function() {
      this.checked ? this.setAttribute("checked", "") : this.removeAttribute("checked");
    }
}
</script>
```

---

## 1. Scope

### In-scope

- 체크박스 1, 체크박스 2의 페이지 로드 시 초기 상태 확인 (checkbox 1: unchecked, checkbox 2: checked)
- 마우스 클릭에 의한 단일 토글 동작 (checked ↔ unchecked)
- 마우스 클릭에 의한 연속 토글 동작 (같은 체크박스를 여러 번 클릭했을 때의 상태 변화)
- 두 체크박스의 독립성 검증 (한쪽 클릭이 다른 쪽 상태에 영향을 주지 않는지)
- 새로고침 시 초기 상태로의 리셋 동작 확인
- 키보드 포커스 이동(Tab) 및 Space/Enter 키를 통한 토글 가능 여부 확인 — 단, 키보드 토글 시의 정확한 기대 동작(onclick 핸들러 동반 실행 여부)은 AMB-001로 별도 처리

### Out-of-scope

- 폼 제출/서버 측 검증 로직: `<form id='checkboxes'>`에 action 속성이나 submit 버튼이 없으며, 서버 통신이 전혀 발생하지 않음. 검증 대상 자체가 존재하지 않음.
- 체크박스 상태의 영속성(새로고침/재방문 간 상태 유지): localStorage, 쿠키, 서버 DB 등 상태 저장 메커니즘이 마크업/스크립트 어디에도 없음. 페이지는 항상 정적 초기 HTML을 다시 받으므로 영속성 자체가 설계상 존재하지 않음.
- 다른 페이지와의 연동(예: the-internet의 다른 데모 페이지로 이동 후 복귀 시 상태 유지 등)
- 인증/권한 관련 동작

### Assumptions

- ASM-001: 이 페이지는 the-internet 데모 사이트의 학습/테스트 연습용 정적 데모이며, 실제 운영 서비스의 기능 요구사항을 대표하지 않는다. 따라서 "정상 동작"의 기준은 현재 구현된 HTML/JS 동작 자체이다.
- ASM-002: 페이지에 별도의 반응형 CSS(미디어 쿼리 등)가 없으며, 뷰포트 크기에 따라 레이아웃이나 동작이 달라지지 않는다고 가정한다. (제공된 마크업에 CSS는 포함되어 있지 않으나, the-internet 사이트의 공통 스타일시트가 적용될 수 있음 — 레이아웃 외형에 한정된 가정이며 체크박스의 기능적 동작에는 영향이 없다고 본다.)
- ASM-003: 사용자는 마우스와 키보드를 모두 사용할 수 있는 일반 데스크톱 브라우저 환경을 사용한다고 가정한다. 스크린리더 등 보조 기술 사용자 시나리오는 WCAG 레벨 미지정으로 인해 검증 범위가 확정되지 않음 (AMB-004 참조).

### Dependencies

- DEP-001: the-internet.herokuapp.com 사이트 자체의 가용성(uptime)에 의존한다. 외부에서 운영하는 데모 사이트이므로 자체적으로 제어할 수 없는 외부 의존성이다.
- 그 외 API, 다른 내부 기능과의 의존성 없음 (페이지가 완전히 독립적인 정적 데모이기 때문).

---

## 2. User Stories

이 페이지에는 공식 유저 스토리나 PRD가 없으므로, 아래 스토리는 모두 **실제 동작을 관찰하여 추론한 것**이다. 추론된 스토리이므로 역할(role) 설정의 타당성을 포함해 AMB-005에 모호점으로 기록한다.

| ID | Role | Feature | Benefit | Source |
|---|---|---|---|---|
| US-001 | QA 학습자/테스트 자동화 연습생 | 체크박스를 클릭해서 체크 상태를 토글하고 싶다 | 체크박스 컨트롤의 기본 상호작용과 상태 전이를 실습/검증할 수 있다 | 추론 (Inferred) |
| US-002 | QA 학습자/테스트 자동화 연습생 | 페이지에 진입했을 때 두 체크박스의 초기 상태(하나는 unchecked, 하나는 checked)를 명확히 구분해서 보고 싶다 | 초기 상태 검증 로직(예: 자동화 스크립트의 사전 조건 체크)을 연습할 수 있다 | 추론 (Inferred) |
| US-003 | 키보드 사용자 | 마우스 없이 키보드만으로 체크박스에 포커스를 이동하고 상태를 토글하고 싶다 | 접근성 있는 방식으로 동일한 기능을 사용할 수 있다 | 추론 (Inferred) |

---

## 3. Acceptance Criteria

### US-001: 클릭을 통한 체크박스 토글

```gherkin
US-001-AC-01
Given 사용자가 /checkboxes 페이지를 열었고 checkbox 1이 unchecked 상태이다
When 사용자가 checkbox 1을 클릭한다
Then checkbox 1은 checked 상태가 된다
```

```gherkin
US-001-AC-02
Given 사용자가 /checkboxes 페이지를 열었고 checkbox 1이 checked 상태이다 (US-001-AC-01 수행 후)
When 사용자가 checkbox 1을 다시 클릭한다
Then checkbox 1은 unchecked 상태로 돌아간다
```

```gherkin
US-001-AC-03
Given 사용자가 /checkboxes 페이지를 열었고 checkbox 2가 checked 상태이다
When 사용자가 checkbox 2를 클릭한다
Then checkbox 2는 unchecked 상태가 된다
```

```gherkin
US-001-AC-04
Given 사용자가 /checkboxes 페이지를 열었고 checkbox 2가 unchecked 상태이다 (US-001-AC-03 수행 후)
When 사용자가 checkbox 2를 다시 클릭한다
Then checkbox 2는 checked 상태로 돌아간다
```

```gherkin
US-001-AC-05
Given 사용자가 /checkboxes 페이지를 열었다
When 사용자가 checkbox 1을 클릭한다
Then checkbox 2의 checked 상태는 클릭 전과 동일하게 유지된다 (영향받지 않는다)
```

```gherkin
US-001-AC-06
Given 사용자가 /checkboxes 페이지를 열었다
When 사용자가 checkbox 2를 클릭한다
Then checkbox 1의 checked 상태는 클릭 전과 동일하게 유지된다 (영향받지 않는다)
```

```gherkin
US-001-AC-07
Given 사용자가 /checkboxes 페이지를 열었고 checkbox 1이 unchecked 상태이다
When 사용자가 checkbox 1을 짝수 번(예: 2회) 클릭한다
Then checkbox 1은 최종적으로 unchecked 상태이다 (원래 상태로 복귀)
```

```gherkin
US-001-AC-08
Given 사용자가 /checkboxes 페이지를 열었고 checkbox 1이 unchecked 상태이다
When 사용자가 checkbox 1을 홀수 번(예: 3회) 클릭한다
Then checkbox 1은 최종적으로 checked 상태이다
```

### US-002: 페이지 초기 상태 및 새로고침 시 리셋

```gherkin
US-002-AC-01
Given 사용자가 /checkboxes 페이지에 처음 진입한다 (캐시되지 않은 최초 로드)
When 페이지 로드가 완료된다
Then checkbox 1은 unchecked 상태로 렌더링된다
```

```gherkin
US-002-AC-02
Given 사용자가 /checkboxes 페이지에 처음 진입한다 (캐시되지 않은 최초 로드)
When 페이지 로드가 완료된다
Then checkbox 2는 checked 상태로 렌더링된다
```

```gherkin
US-002-AC-03
Given 사용자가 checkbox 1을 클릭하여 checked 상태로 만들고, checkbox 2를 클릭하여 unchecked 상태로 만들었다
When 사용자가 페이지를 새로고침한다
Then checkbox 1은 다시 unchecked 상태로 렌더링된다
```

```gherkin
US-002-AC-04
Given 사용자가 checkbox 1을 클릭하여 checked 상태로 만들고, checkbox 2를 클릭하여 unchecked 상태로 만들었다
When 사용자가 페이지를 새로고침한다
Then checkbox 2는 다시 checked 상태로 렌더링된다
```

### US-003: 키보드를 통한 포커스 이동 및 토글

```gherkin
US-003-AC-01
Given 사용자가 /checkboxes 페이지를 열었고 포커스가 페이지 본문(body) 또는 그 이전 포커스 가능 요소에 있다
When 사용자가 Tab 키를 1회 누른다
Then 포커스가 checkbox 1로 이동한다 (포커스 인디케이터가 시각적으로 표시된다)
```

```gherkin
US-003-AC-02
Given checkbox 1에 포커스가 있다
When 사용자가 Tab 키를 1회 누른다
Then 포커스가 checkbox 2로 이동한다
```

```gherkin
US-003-AC-03
Given checkbox 1에 포커스가 있고 checkbox 1이 unchecked 상태이다
When 사용자가 Space 키를 누른다
Then checkbox 1의 checked 상태가 토글되어 checked가 된다 (브라우저 네이티브 동작 기준 기대값 — onclick 핸들러 실행 여부는 AMB-001 참조)
```

```gherkin
US-003-AC-04
Given checkbox 2에 포커스가 있고 checkbox 2가 checked 상태이다
When 사용자가 Shift+Tab 키를 눌러 checkbox 1로 포커스를 되돌린다
Then 포커스가 checkbox 1로 이동하고 checkbox 2의 checked 상태는 변경되지 않는다
```

---

## 4. Test Conditions

### Equivalence Classes (동등 분할)

체크박스 상태는 불연속적인 boolean 값이므로 전형적인 입력값 동등 분할보다는 "상태 클래스" 관점에서 간단히 적용한다.

| 클래스 ID | 대상 | 클래스 | 설명 |
|---|---|---|---|
| EC-01 | checkbox 1, checkbox 2 | 유효 클래스 — checked | 체크박스가 checked 상태인 경우 |
| EC-02 | checkbox 1, checkbox 2 | 유효 클래스 — unchecked | 체크박스가 unchecked 상태인 경우 |

체크박스 input의 checked 속성은 boolean 2값만 가지므로 무효 클래스(invalid class)는 존재하지 않는다. (텍스트/숫자 입력이 아니므로 형식 오류, 범위 초과 같은 무효값 개념이 적용되지 않음)

### Boundary Values (경계값 분석)

적용 불가. 이 기능에는 숫자나 문자열 길이 제약이 있는 입력 필드가 없으며, 체크박스는 boolean 2-state 컨트롤이므로 경계값 분석 기법이 의미를 갖는 대상(min/max 범위)이 존재하지 않는다.

### State Transitions (상태 전이)

체크박스 1개를 기준으로 한 상태-이벤트-전이는 다음과 같다. 상태는 {Unchecked, Checked} 2가지, 이벤트는 {Click} 1종이다 (Space/Enter 키 토글의 동등성 여부는 AMB-001로 별도 처리).

#### 체크박스 1개 기준 상태 전이표

| 현재 상태 | 이벤트 | 다음 상태 | 비고 |
|---|---|---|---|
| Unchecked | Click | Checked | onclick 핸들러가 setAttribute("checked", "")를 호출 |
| Checked | Click | Unchecked | onclick 핸들러가 removeAttribute("checked")를 호출 |
| Unchecked | Page Reload | Unchecked | 서버가 항상 초기 정적 HTML 반환 (checkbox 1 기준) |
| Checked | Page Reload | Unchecked | 새로고침 시 상태가 보존되지 않고 초기값으로 강제 리셋됨 (checkbox 1 기준, 초기값=unchecked) |

상태 전이 다이어그램 (checkbox 1, 초기 상태 = Unchecked):

```
        click               click
  ┌──────────────┐    ┌──────────────┐
  │              ▼    │              ▼
[Unchecked] ────────► [Checked] ─────┐
  ▲                                   │
  │              click                │
  └───────────────────────────────────┘

  reload (모든 상태에서) ──► Unchecked (초기값으로 고정 리셋)
```

checkbox 2는 초기 상태만 다르고(Checked) 전이 규칙은 동일하다. reload 시 checkbox 2는 항상 Checked로 리셋된다.

#### 두 체크박스 조합 상태 결정 테이블

두 체크박스는 완전히 독립적으로 동작하므로(US-001-AC-05, US-001-AC-06 참조) 조합 상태는 단순 곱집합이며 상호 간섭이 없음을 검증하는 목적의 테이블이다.

| 조건: checkbox 1 상태 | 조건: checkbox 2 상태 | 이벤트 | 기대 결과: checkbox 1 | 기대 결과: checkbox 2 |
|---|---|---|---|---|
| Unchecked (초기값) | Checked (초기값) | (없음, 초기 로드) | Unchecked | Checked |
| Unchecked | Checked | checkbox 1 클릭 | Checked | Checked (불변) |
| Checked | Checked | checkbox 2 클릭 | Checked (불변) | Unchecked |
| Checked | Unchecked | checkbox 1 클릭 | Unchecked | Unchecked (불변) |
| Unchecked | Unchecked | checkbox 2 클릭 | Unchecked (불변) | Checked |
| (임의 상태 X) | (임의 상태 Y) | 페이지 새로고침 | Unchecked (초기값으로 고정) | Checked (초기값으로 고정) |

### Decision Tables

위 "두 체크박스 조합 상태 결정 테이블"이 본 기능의 결정 테이블 역할을 겸한다. 별도의 복잡한 조건 조합(3개 이상의 독립 조건)이 없으므로 추가 결정 테이블은 작성하지 않는다.

---

## 5. Risk Analysis

| 영역 | 리스크 설명 | 발생가능성 | 영향도 | 우선순위 | 근거 |
|---|---|---|---|---|---|
| 기본 토글 동작 | 클릭 시 checked 상태가 토글되지 않거나 반대로 동작 | 낮음 | 높음 | P0 | 페이지의 핵심 유일 기능이므로 실패 시 전체 기능 무의미. 코드상 setAttribute/removeAttribute 로직은 단순하나 회귀 발생 시 즉시 핵심 기능 상실 |
| 라벨-입력 연결 누락 (접근성) | "checkbox 1", "checkbox 2" 텍스트가 `<label>` 태그가 아닌 순수 텍스트 노드이며 for/id 연결이 없어, 라벨 텍스트를 클릭해도 토글되지 않음. 스크린리더 사용자는 체크박스의 목적을 텍스트만으로 인지해야 하며 클릭 가능 영역이 좁아 모터 장애 사용자의 사용성도 저하됨 | 높음 (현재 마크업 상 100% 발생) | 중간 | P1 | WCAG 1.3.1(정보와 관계), 4.1.2(이름/역할/값) 위반 가능성. 기능은 동작하지만 접근성 결함이 명확히 존재. 다만 사용자가 의도적으로 둔 단순 데모일 가능성이 있어 AMB-003에서 확인 필요 |
| id/name 속성 부재로 인한 자동화 선택자 불안정성 | 두 체크박스 모두 id, name, class 등 고유 식별 속성이 없어 자동화 스크립트가 nth-of-type/인덱스 기반 선택자에 의존해야 함. 향후 마크업에 체크박스가 추가/순서 변경되면 기존 자동화 테스트가 잘못된 요소를 선택할 위험이 있음 | 중간 | 중간 | P1 | 현재는 정적 데모라 마크업 변경 가능성이 낮지만, 자동화 유지보수성 관점에서 구조적 취약점이며 test-case-author/automation-engineer 단계에 직접 영향을 줌 |
| 새로고침 시 상태 리셋 | 사용자가 상태 변경 후 새로고침하면 항상 초기값으로 돌아가는데, 이를 버그로 오인하고 잘못된 결함 리포트를 작성할 위험 | 낮음 | 낮음 | P2 | 기능적으로는 의도된 정적 데모 동작이지만(영속성 메커니즘 부재), QA 관점에서 "사양 vs 한계" 혼동 가능성이 있어 AMB-002로 명확화 필요 |
| 연속/빠른 클릭(더블클릭, 연타) 시 상태 불일치 | 매우 빠르게 연속 클릭 시 onclick 핸들러가 모든 클릭 이벤트를 누락 없이 처리하지 못해 checked 속성과 실제 화면 표시가 불일치할 가능성 | 낮음 | 낮음 | P2 | 단순 동기 함수이며 비동기 처리가 없어 이론적 위험은 낮으나, 브라우저 렌더링과 attribute 동기화 타이밍 차이를 검증하는 엣지 케이스로 가치가 있음 |
| 키보드 토글 미동작 | Space/Enter로 포커스된 체크박스를 토글할 때 onclick 핸들러가 실행되지 않아 checked 속성(attribute)이 갱신되지 않고, DOM property(checked)만 변경되는 상태 불일치가 발생할 가능성 | 중간 | 중간 | P1 | 브라우저가 키보드 토글 시 합성 click 이벤트를 발생시키는지가 불확실(AMB-001). 만약 발생시키지 않는다면 키보드 사용자에게는 기능이 부분적으로만 동작하는 것으로 보일 수 있음 |

---

## 6. Platform-Specific Considerations

### Web

- **브라우저 호환성**: 특정 브라우저나 버전이 입력에 명시되지 않음. AMB-006으로 처리.
- **반응형 디자인 브레이크포인트**: 페이지에 미디어 쿼리나 반응형 레이아웃 요구사항이 마크업에 없으며, 단순 정적 데모 페이지이므로 별도 브레이크포인트 검증이 필요하지 않다고 판단함(ASM-002). 별도 브레이크포인트 목록은 작성하지 않음.
- **키보드 내비게이션과 마우스 인터랙션**:
  - 마우스: 체크박스 input 요소 자체의 클릭 가능 영역(보통 체크박스 아이콘 그 자체, 약 13x13px ~ 16x16px 브라우저 기본 렌더링 크기)에서만 클릭이 동작한다. 라벨 텍스트 영역은 클릭 가능 영역에 포함되지 않는다(사실 5).
  - 키보드: Tab 키로 체크박스 간 포커스 이동이 가능해야 한다(브라우저 기본 동작). Space 키로 포커스된 체크박스를 토글하는 것이 표준 HTML 체크박스의 기본 동작이나, 이 페이지의 onclick 핸들러가 키보드 토글 시에도 동반 실행되는지는 AMB-001로 확인 필요.
- **접근성**: WCAG 준수 레벨이 명시되지 않음. AMB-004로 처리. 다만 라벨-입력 연결 누락(사실 5)은 레벨과 무관하게 일반적인 접근성 모범 사례 위반이므로 Risk Analysis에 별도 기록함.

### Mobile

**N/A** — 사유: 이 페이지는 모바일 네이티브 앱이 아니며, 별도의 모바일 타겟이 명시되지 않았다. 또한 반응형 디자인이 적용되지 않은 단순 데스크톱 지향 데모 웹페이지로 확인되었으므로(ASM-002), 모바일 플랫폼 전용 고려사항(터치 제스처, 화면 회전, 백그라운드/포그라운드 전환, 네트워크 전환, 디바이스 권한, iOS/Android 동작 차이, OS 버전 지원)은 본 분석의 범위에 포함하지 않는다. 모바일 브라우저에서의 단순 접근(터치로 체크박스 탭) 자체는 기술적으로 가능하지만, 이는 Web 섹션의 "마우스/터치 클릭 가능 영역" 관점으로 흡수되며 별도 모바일 섹션을 구성할 필요는 없다고 판단함.

---

## 7. Non-Functional Requirements 평가

| 항목 | 평가 |
|---|---|
| 성능 | 측정 가능한 성능 기준(P95 응답시간, 렌더링 시간 등)이 요구사항에 없음. 정적 페이지이고 클릭 핸들러도 동기적 단순 연산이므로 일반적으로 성능 리스크가 낮다고 판단되나, 명시적 SLA가 없으므로 정량적 성능 테스트는 본 분석 범위에서 제외함 |
| 보안 | 폼 제출이나 서버 통신이 없어 XSS, CSRF 등 전형적인 보안 취약점 벡터가 존재하지 않음. 별도 보안 요구사항 없음 |
| 접근성 | WCAG 준수 레벨 미지정(AMB-004). 라벨-입력 연결 누락이라는 구체적 결함은 Risk Analysis에 기록됨 |
| 다국어/지역화 | 라벨 텍스트("checkbox 1", "checkbox 2")가 영어 하드코딩이며 다국어 지원 요구사항이 없음. 별도 검증 불필요 |
| 호환성 | 브라우저 버전 범위 미지정(AMB-006) |
