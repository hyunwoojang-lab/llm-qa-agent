# Add/Remove Elements 자동화 테스트

`https://the-internet.herokuapp.com/add_remove_elements/` 기능에 대한 Playwright + TypeScript 자동화 테스트입니다.
이 스위트는 공유 Playwright 프로젝트(`docs/qa/automation/web/`) 안에 포함되어 있으며, 별도의 `package.json`이나 설정 파일을 갖지 않습니다.

## 구성

| 경로 | 설명 |
|---|---|
| `pages/add-remove-elements/AddRemoveElementsPage.ts` | Page Object (셀렉터/액션 정의) |
| `fixtures/add-remove-elements/testData.ts` | URL 경로, 개수, 인덱스 등 테스트 데이터 |
| `tests/add-remove-elements/add-element.spec.ts` | TC-ARE-001~007 (Add Element) |
| `tests/add-remove-elements/delete-element.spec.ts` | TC-ARE-008~014 (Delete Element, 핵심 known-behavior 포함) |
| `tests/add-remove-elements/state-persistence.spec.ts` | TC-ARE-015~018 (새로고침/탭 격리) |
| `tests/add-remove-elements/accessibility.spec.ts` | TC-ARE-019~020 (키보드 접근성) |

## 핵심 사양 (known-behavior)

이 페이지의 Delete 버튼은 **클릭한 버튼이 삭제되는 것이 아니라, 항상 가장 먼저 추가된(첫 번째) 버튼이 삭제**됩니다.
TC-ARE-010 ~ TC-ARE-012가 이 동작을 검증합니다. 모든 Delete 버튼의 텍스트가 동일("Delete")하므로,
테스트는 각 버튼에 추가 순서를 나타내는 `data-test-order` 속성을 부여한 뒤, 클릭 후 남아있는 버튼의 원래 순서로 어떤 버튼이 제거되었는지 검증합니다.

## 사전 요구사항

- Node.js 18 이상
- 공유 프로젝트 루트(`docs/qa/automation/web/`)에 이미 의존성이 설치되어 있어야 합니다. 설치가 안 되어 있다면:

```bash
cd docs/qa/automation/web
npm install
npx playwright install chromium
```

## 실행 명령어

모든 명령은 공유 프로젝트 루트(`docs/qa/automation/web/`)에서 실행합니다.

```bash
# add-remove-elements 스위트 전체 실행
npx playwright test tests/add-remove-elements

# 스모크만 실행
npx playwright test tests/add-remove-elements --grep @smoke

# P0만 실행
npx playwright test tests/add-remove-elements --grep @P0

# 특정 태그(예: known-behavior)만 실행
npx playwright test tests/add-remove-elements --grep @known-behavior

# 특정 케이스 ID 실행
npx playwright test --grep "TC-ARE-012"

# 단일 스펙 파일 실행
npx playwright test tests/add-remove-elements/delete-element.spec.ts
```

## 디버깅

```bash
# UI 모드(스텝별 시각적 디버깅)
npx playwright test tests/add-remove-elements --ui

# headed 모드(브라우저 창을 띄워 실행)
npx playwright test tests/add-remove-elements --headed

# 디버거 연결
npx playwright test tests/add-remove-elements --debug
```

## 리포트 확인

```bash
# 최근 실행 HTML 리포트 열기
npx playwright show-report
```

실패 시 스크린샷/비디오/trace가 `test-results/`에 보관됩니다(설정: `screenshot/video/trace = retain-on-failure`).

## 타입 체크

```bash
npx tsc --noEmit
```
