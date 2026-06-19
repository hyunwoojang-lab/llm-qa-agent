import { test, expect } from '@playwright/test';
import { AddRemoveElementsPage } from '../../pages/AddRemoveElementsPage';
import { addRemoveElements } from '../../fixtures/add-remove-elements/testData';

const { counts } = addRemoveElements;

test.describe('키보드 접근성', () => {
  let arePage: AddRemoveElementsPage;

  test.beforeEach(async ({ page }) => {
    arePage = new AddRemoveElementsPage(page);
    await arePage.goto();
  });

  test('TC-ARE-019: Tab으로 Add Element에 포커스 후 Enter로 활성화하여 Delete 버튼이 추가됨 @P1 @accessibility @keyboard', async () => {
    await test.step('Add Element 버튼에 포커스를 이동한다', async () => {
      await arePage.getAddButton().focus();
    });

    await test.step('Add Element 버튼에 포커스가 위치했는지 확인한다', async () => {
      await expect(arePage.getAddButton()).toBeFocused();
    });

    await test.step('Enter 키로 활성화한다', async () => {
      await arePage.addElementWithKeyboard();
    });

    await test.step('Delete 버튼이 1개 추가되었는지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(counts.single);
    });
  });

  test('TC-ARE-020: Tab으로 Delete 버튼에 포커스 후 Space로 활성화하여 버튼이 제거됨 @P1 @accessibility @keyboard', async () => {
    await test.step('사전 조건으로 Add Element를 1회 클릭한다', async () => {
      await arePage.addElements(1);
    });

    await test.step('Delete 버튼이 1개인지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(counts.single);
    });

    await test.step('Delete 버튼에 포커스를 이동한다', async () => {
      await arePage.getDeleteButtons().first().focus();
    });

    await test.step('Delete 버튼에 포커스가 위치했는지 확인한다', async () => {
      await expect(arePage.getDeleteButtons().first()).toBeFocused();
    });

    await test.step('Space 키로 활성화한다', async () => {
      await arePage.deleteFirstWithKeyboard();
    });

    await test.step('Delete 버튼이 0개가 되었는지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(0);
    });
  });
});
