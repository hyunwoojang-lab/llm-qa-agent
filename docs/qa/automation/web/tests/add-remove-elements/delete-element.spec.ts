import { test, expect } from '@playwright/test';
import { AddRemoveElementsPage } from '../../pages/AddRemoveElementsPage';
import { addRemoveElements } from '../../fixtures/add-remove-elements/testData';

const { counts, targetIndex } = addRemoveElements;

/**
 * 모든 Delete 버튼은 텍스트가 동일("Delete")하므로,
 * "어느 버튼이 제거되었는가"를 추적하려면 각 버튼에 고유 식별자를 심어야 한다.
 * 여기서는 추가된 순서대로 data-test-order 속성을 부여하여
 * 클릭 후 살아남은 버튼/제거된 버튼의 원래 순서를 검증한다.
 */
async function tagButtonsWithOrder(page: import('@playwright/test').Page): Promise<void> {
  await page.evaluate(() => {
    const buttons = document.querySelectorAll('#elements button.added-manually');
    buttons.forEach((btn, idx) => {
      btn.setAttribute('data-test-order', String(idx));
    });
  });
}

/** 현재 남아있는 버튼들의 원래 순서(data-test-order) 목록을 반환한다. */
async function getRemainingOrders(page: import('@playwright/test').Page): Promise<string[]> {
  return page.evaluate(() => {
    const buttons = document.querySelectorAll('#elements button.added-manually');
    return Array.from(buttons).map((btn) => btn.getAttribute('data-test-order') ?? '');
  });
}

test.describe('Delete Element 동작', () => {
  let arePage: AddRemoveElementsPage;

  test.beforeEach(async ({ page }) => {
    arePage = new AddRemoveElementsPage(page);
    await arePage.goto();
  });

  test('TC-ARE-008: Delete 버튼 1개 상태에서 클릭 시 0개가 됨 @P0 @smoke @delete-element', async () => {
    await test.step('사전 조건으로 Add Element를 1회 클릭한다', async () => {
      await arePage.addElements(1);
    });

    await test.step('Delete 버튼이 1개인지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(counts.single);
    });

    await test.step('유일한 Delete 버튼을 클릭한다', async () => {
      await arePage.clickDeleteAt(targetIndex.first);
    });

    await test.step('Delete 버튼이 0개가 되었는지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(0);
    });
  });

  test('TC-ARE-009: Delete 버튼 0개 상태에서는 클릭 가능한 Delete 버튼이 존재하지 않음 @P1 @delete-element @negative', async () => {
    await test.step('초기 상태에서 Delete 버튼 셀렉터 조회 결과가 0개임을 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(0);
    });
  });

  test('TC-ARE-010: 3개 중 마지막(3번째) 클릭 시 첫 번째 버튼이 삭제됨 @P0 @delete-element @known-behavior', async ({ page }) => {
    await test.step('사전 조건으로 Add Element를 3회 클릭한다', async () => {
      await arePage.addElements(counts.triple);
    });

    await test.step('Delete 버튼이 3개인지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(counts.triple);
    });

    await test.step('버튼들에 추가된 순서를 태깅한다', async () => {
      await tagButtonsWithOrder(page);
    });

    await test.step('마지막(3번째) 버튼을 클릭한다', async () => {
      await arePage.clickDeleteAt(targetIndex.third);
    });

    await test.step('Delete 버튼이 2개로 줄었는지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(2);
    });

    await test.step('제거된 버튼이 원래 1번째 버튼인지 확인한다', async () => {
      // 클릭 전 1번째(order=0)는 사라지고, 2번째/3번째(order=1,2)가 남는다.
      // 클릭한 3번째(order=2)는 여전히 존재한다.
      expect(await getRemainingOrders(page)).toEqual(['1', '2']);
    });
  });

  test('TC-ARE-011: 3개 중 중간(2번째) 클릭 시 첫 번째 버튼이 삭제됨 @P0 @delete-element @known-behavior', async ({ page }) => {
    await test.step('사전 조건으로 Add Element를 3회 클릭한다', async () => {
      await arePage.addElements(counts.triple);
    });

    await test.step('Delete 버튼이 3개인지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(counts.triple);
    });

    await test.step('버튼들에 추가된 순서를 태깅한다', async () => {
      await tagButtonsWithOrder(page);
    });

    await test.step('중간(2번째) 버튼을 클릭한다', async () => {
      await arePage.clickDeleteAt(targetIndex.second);
    });

    await test.step('Delete 버튼이 2개로 줄었는지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(2);
    });

    await test.step('제거된 버튼이 원래 1번째 버튼인지 확인한다', async () => {
      // 클릭한 2번째(order=1)는 남아있고, 1번째(order=0)가 제거된다.
      expect(await getRemainingOrders(page)).toEqual(['1', '2']);
    });
  });

  test('TC-ARE-012: 동일한 마지막 버튼을 반복 클릭해도 항상 첫 번째 버튼부터 삭제됨 @P0 @delete-element @negative @known-behavior', async ({ page }) => {
    await test.step('사전 조건으로 Add Element를 5회 클릭한다', async () => {
      await arePage.addElements(counts.five);
    });

    await test.step('Delete 버튼이 5개인지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(counts.five);
    });

    await test.step('버튼들에 추가된 순서를 태깅한다', async () => {
      await tagButtonsWithOrder(page);
    });

    await test.step('마지막 버튼을 1회 클릭한다', async () => {
      await arePage.clickLastDelete();
    });

    await test.step('개수가 4개로 줄고 원래 1번째 버튼이 제거되었는지 확인한다', async () => {
      // 원래 0이 사라지고 1,2,3,4가 남는다. 클릭한 마지막(order=4)은 그대로 존재.
      await expect(arePage.getDeleteButtons()).toHaveCount(4);
      expect(await getRemainingOrders(page)).toEqual(['1', '2', '3', '4']);
    });

    await test.step('같은 위치(마지막) 버튼을 재클릭한다', async () => {
      await arePage.clickLastDelete();
    });

    await test.step('개수가 3개로 줄고 원래 2번째 버튼이 제거되었는지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(3);
      expect(await getRemainingOrders(page)).toEqual(['2', '3', '4']);
    });

    await test.step('같은 위치(마지막) 버튼을 다시 클릭한다', async () => {
      await arePage.clickLastDelete();
    });

    await test.step('개수가 2개로 줄었는지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(2);
    });

    await test.step('같은 위치(마지막) 버튼을 다시 클릭한다', async () => {
      await arePage.clickLastDelete();
    });

    await test.step('개수가 1개로 줄고, 남은 버튼이 원래 클릭 대상이었던 5번째 버튼인지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(1);
      expect(await getRemainingOrders(page)).toEqual(['4']);
    });

    await test.step('마지막으로 남은 버튼을 클릭한다', async () => {
      await arePage.clickLastDelete();
    });

    await test.step('원래 클릭 대상이었던 5번째 버튼이 비로소 제거되어 0개가 되었는지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(0);
    });
  });

  test('TC-ARE-013: Delete 0개 상태에서는 클릭 이벤트가 발생할 수 없음(대상 없음 확인) @P1 @delete-element @negative', async () => {
    await test.step('사전 조건으로 Add Element를 3회 클릭한다', async () => {
      await arePage.addElements(counts.triple);
    });

    await test.step('Delete 버튼이 3개인지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(counts.triple);
    });

    await test.step('첫 번째 위치의 Delete 버튼을 3회 클릭하여 모든 버튼을 제거한다', async () => {
      // 항상 첫 번째가 제거되므로 인덱스 0을 3번 클릭하면 모두 사라진다.
      await arePage.clickDeleteAt(targetIndex.first);
      await arePage.clickDeleteAt(targetIndex.first);
      await arePage.clickDeleteAt(targetIndex.first);
    });

    await test.step('조회 결과가 0개이며 클릭 가능한 대상이 없음을 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(0);
    });
  });

  test('TC-ARE-014: 5개 중 첫 번째 클릭 시 클릭한 버튼이 삭제됨(우연한 일치 검증) @P1 @delete-element @regression', async ({ page }) => {
    await test.step('사전 조건으로 Add Element를 5회 클릭한다', async () => {
      await arePage.addElements(counts.five);
    });

    await test.step('Delete 버튼이 5개인지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(counts.five);
    });

    await test.step('버튼들에 추가된 순서를 태깅한다', async () => {
      await tagButtonsWithOrder(page);
    });

    await test.step('첫 번째 버튼을 클릭한다', async () => {
      await arePage.clickDeleteAt(targetIndex.first);
    });

    await test.step('개수가 4개로 줄고, 클릭 대상과 삭제 대상이 일치하는지 확인한다', async () => {
      // 첫 번째(order=0)를 클릭했고 항상 첫 번째가 제거되므로 결과적으로 동일하다.
      await expect(arePage.getDeleteButtons()).toHaveCount(4);
      expect(await getRemainingOrders(page)).toEqual(['1', '2', '3', '4']);
    });
  });
});
