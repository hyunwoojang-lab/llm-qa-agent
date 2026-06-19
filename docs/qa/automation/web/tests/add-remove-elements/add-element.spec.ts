import { test, expect } from '@playwright/test';
import { AddRemoveElementsPage } from '../../pages/AddRemoveElementsPage';
import { addRemoveElements } from '../../fixtures/add-remove-elements/testData';

const { counts } = addRemoveElements;

test.describe('Add Element 동작', () => {
  let arePage: AddRemoveElementsPage;

  test.beforeEach(async ({ page }) => {
    arePage = new AddRemoveElementsPage(page);
    await arePage.goto();
  });

  test('TC-ARE-001: Add Element 버튼 1회 클릭 시 Delete 버튼 1개가 추가됨 @P0 @smoke @add-element', async () => {
    await test.step('초기 상태에 Delete 버튼이 0개임을 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(0);
    });

    await test.step('Add Element 버튼을 1회 클릭한다', async () => {
      await arePage.addElements(1);
    });

    await test.step('Delete 버튼이 1개로 증가했는지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(counts.single);
    });
  });

  test('TC-ARE-002: Add Element 버튼을 클릭하지 않으면 Delete 버튼이 생성되지 않음 @P2 @add-element @negative', async () => {
    await test.step('클릭하지 않은 상태에서 Delete 버튼이 0개로 유지됨을 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(0);
    });
  });

  test('TC-ARE-003: Delete 1개 상태에서 Add 클릭 시 2개로 증가하고 새 버튼이 마지막에 추가됨 @P1 @add-element @regression', async () => {
    await test.step('사전 조건으로 Add Element를 1회 클릭한다', async () => {
      await arePage.addElements(1);
    });

    await test.step('Delete 버튼이 1개인지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(1);
    });

    await test.step('Add Element를 1회 더 클릭한다', async () => {
      await arePage.addElements(1);
    });

    await test.step('Delete 버튼이 2개로 증가했는지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(counts.double);
    });

    await test.step('마지막에 추가된 버튼이 Delete 텍스트를 가지는지 확인한다', async () => {
      await expect(arePage.getDeleteButtons().last()).toHaveText('Delete');
    });
  });

  test('TC-ARE-004: Delete 9개 상태에서 Add 클릭 시 10개로 증가함(경계값) @P1 @add-element @boundary', async () => {
    await test.step('사전 조건으로 Add Element를 9회 클릭한다', async () => {
      await arePage.addElements(counts.nineBoundary);
    });

    await test.step('Delete 버튼이 9개인지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(counts.nineBoundary);
    });

    await test.step('Add Element를 1회 더 클릭한다', async () => {
      await arePage.addElements(1);
    });

    await test.step('Delete 버튼이 정확히 10개가 되었는지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(counts.tenBoundary);
    });
  });

  test('TC-ARE-005: Add Element 더블클릭(2회 연타) 시 정확히 2개가 추가됨 @P1 @add-element @regression', async () => {
    await test.step('초기 상태가 0개임을 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(0);
    });

    await test.step('Add Element를 빠르게 2회 클릭한다', async () => {
      await arePage.addElements(2);
    });

    await test.step('Delete 버튼이 디바운스 없이 정확히 2개로 누적되었는지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(counts.double);
    });
  });

  test('TC-ARE-006: Add Element 10회 연타 시 정확히 10개가 추가됨(경계값) @P1 @add-element @boundary', async () => {
    await test.step('초기 상태가 0개임을 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(0);
    });

    await test.step('Add Element를 연속 10회 클릭한다', async () => {
      await arePage.addElements(10);
    });

    await test.step('Delete 버튼이 정확히 10개가 되었는지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(counts.tenBoundary);
    });
  });

  test('TC-ARE-007: Add Element 50회 연타 시 정확히 50개가 추가됨(가벼운 한계 테스트) @P2 @add-element @boundary @limit-test', async () => {
    await test.step('초기 상태가 0개임을 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(0);
    });

    await test.step('Add Element를 연속 50회 클릭한다', async () => {
      await arePage.addElements(counts.fiftyLimit);
    });

    await test.step('Delete 버튼이 정확히 50개가 되었는지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(counts.fiftyLimit);
    });
  });
});
