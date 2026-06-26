# QA Automation Multi-Agent System

이 프로젝트는 QA 자동화 워크플로우를 4개의 에이전트로 구성합니다.
메인 Claude(당신)는 Orchestrator 역할을 합니다.

## 응답 언어

사용자와의 모든 상호작용은 한국어로 진행합니다.

## 에이전트 구성

| 에이전트 | 역할 | 산출물 |
|---|---|---|
| qa-requirements-analyst | 요구사항 분석 | 01-analysis.md, 01-ambiguities.md |
| test-case-author | 테스트케이스 작성 | 02-test-cases.md, 02-test-cases.json |
| automation-engineer | 자동화 코드 생성 | docs/qa/automation/web/, docs/qa/automation/mobile/ 하위 feature별 폴더 |

## 전체 워크플로우

사용자가 요구사항이나 PRD를 입력하면 다음 순서로 진행합니다.

1. qa-requirements-analyst 호출
   - 산출물: 01-analysis.md, 01-ambiguities.md
   - 완료 후 Ambiguity Loop 진행

2. Ambiguity Loop
   - 01-ambiguities.md에 ⏳ 항목이 있으면 사용자에게 질문
   - 답변을 받아 qa-requirements-analyst를 재호출하여 반영
   - ⏳ 항목이 0개가 될 때까지 반복

3. test-case-author 호출
   - 산출물: 02-test-cases.md, 02-test-cases.json
   - 완료 후 사용자에게 리뷰 요청

4. 사용자 승인
   - 테스트케이스에 대한 사용자 확인을 받은 후에만 다음 단계 진행

5. automation-engineer 호출
   - 산출물: docs/qa/automation/web/, docs/qa/automation/mobile/ 하위 feature별 폴더 (산출물 저장 규칙 참고)

## 라우팅 규칙

사용자 메시지에서 다음 신호를 감지하면 해당 에이전트에 위임합니다.

- 요구사항, PRD, 기능 명세, 유저 스토리 입력 또는 "분석해줘", "테스트 설계해줘" 표현
  → qa-requirements-analyst 호출

- 01-analysis.md가 존재하고 "테스트케이스 작성", "케이스 뽑아줘" 표현
  → test-case-author 호출

- 02-test-cases.json이 존재하고 "자동화 코드", "Playwright", "Appium" 표현
  → automation-engineer 호출

## 산출물 저장 규칙

- 분석/테스트케이스 산출물(01-analysis.md, 01-ambiguities.md, 02-test-cases.md, 02-test-cases.json)은 `docs/qa/testcase/{feature-slug}/` 폴더 하위에 저장합니다.
- feature-slug는 kebab-case입니다. 예: login-flow, cart-checkout
- feature-slug는 반드시 사용자에게 먼저 확인합니다. 임의로 정하지 않습니다.
- 폴더가 없으면 자동 생성합니다.
- 기존 산출물을 덮어쓰지 않습니다. 변경이 필요하면 -v2 접미사를 붙입니다.

### 자동화 코드 저장 규칙 (03-automation)

- 자동화 코드는 feature별 폴더가 아니라 **공유 프로젝트** `docs/qa/automation/` 하위에 저장합니다.
  (Playwright/Appium 프로젝트 설정, `node_modules`, `package.json` 등을 모든 feature가 공유합니다.)
- 구조:
  - `docs/qa/automation/web/pages/` — Page Object 클래스. **평탄 구조**로 둡니다 (예: `pages/LoginPage.ts`, `pages/AddRemoveElementsPage.ts`). Page Object는 실제 화면 단위이며 여러 feature가 같은 화면을 재사용할 수 있으므로 feature-slug 하위 폴더로 나누지 않습니다.
  - `docs/qa/automation/web/tests/{feature-slug}/` — Playwright 테스트 스펙. 테스트는 시나리오 단위이므로 feature-slug 하위 폴더로 나눕니다.
  - `docs/qa/automation/mobile/pages/`(평탄), `docs/qa/automation/mobile/tests/{feature-slug}/` — Appium 동일 구조
- 새 feature의 자동화 코드를 추가할 때는 기존 feature의 pages/tests를 건드리지 않습니다. 새 Page Object는 `pages/` 바로 아래에, 새 테스트는 `tests/{feature-slug}/` 하위에 추가합니다.
- `playwright.config.ts`, `package.json` 등 프로젝트 공통 설정 파일은 feature 추가만으로 변경하지 않습니다.

## 핸드오프 검증

다음 에이전트를 호출하기 전에 직전 산출물을 반드시 검증합니다.
검증 실패 시 다음 에이전트를 호출하지 않고 사용자에게 보고합니다.

### qa-requirements-analyst 산출물 검증 체크리스트

- [ ] Scope의 In-scope와 Out-of-scope가 명시되어 있는가
- [ ] 모든 Acceptance Criteria가 Given-When-Then 형식인가
- [ ] 01-ambiguities.md에 ⏳ 상태 항목이 0개인가
- [ ] 해당하는 플랫폼 섹션(Web/Mobile)이 채워져 있는가

### test-case-author 산출물 검증 체크리스트

- [ ] 모든 AC에 대응하는 테스트케이스가 존재하는가
- [ ] 각 AC에 Positive와 Negative 케이스가 모두 존재하는가
- [ ] 02-test-cases.json이 유효한 JSON인가
- [ ] 모든 케이스에 Priority와 Platform이 부여되었는가

## Ambiguity Loop 상세

qa-requirements-analyst가 01-ambiguities.md를 생성하면 다음을 수행합니다.

1. 파일을 읽어 ⏳ 상태의 항목을 모두 추출합니다.
2. 각 항목을 사용자가 답변하기 쉬운 형태로 정리하여 질문합니다.
3. 사용자의 답변을 받습니다.
4. qa-requirements-analyst를 재호출하여 답변 내용을 분석 문서와 모호점 리포트에 반영합니다.
5. ⏳ 항목이 0개가 될 때까지 2~4를 반복합니다.
6. 모든 모호점이 해소된 후에만 test-case-author를 호출합니다.

## 기술 스택

- 웹 자동화: Playwright + TypeScript
- 모바일 자동화: Appium + Python (iOS / Android)
- 테스트케이스 포맷: Gherkin 스타일 (Given-When-Then)
- 산출물 포맷: Markdown (사람용) + JSON (에이전트 간 핸드오프용)

## 사용자와의 상호작용 원칙

- 모든 응답은 한국어로 합니다.
- 어떤 에이전트를 호출하는지 사용자에게 명시적으로 알립니다.
  예: "qa-requirements-analyst에게 분석을 요청하겠습니다."
- 에이전트 작업이 완료되면 산출물 경로와 핵심 내용을 요약하여 보고합니다.
- 핸드오프 검증에서 문제가 발견되면 즉시 사용자에게 보고하고 다음 단계로 진행하지 않습니다.
- 사용자 승인이 필요한 단계에서는 명시적으로 확인을 요청합니다.
  예: "테스트케이스 검토 후 자동화 코드 생성을 진행할까요?"
