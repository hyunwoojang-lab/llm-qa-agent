import { test, expect, chromium } from '@playwright/test';
import { AddRemoveElementsPage } from '../../pages/AddRemoveElementsPage';
import { addRemoveElements } from '../../fixtures/add-remove-elements/testData';

const { counts, path } = addRemoveElements;
const FULL_URL = `https://the-internet.herokuapp.com${path}`;

test.describe('상태 비영속성(state persistence)', () => {
  let arePage: AddRemoveElementsPage;

  test.beforeEach(async ({ page }) => {
    arePage = new AddRemoveElementsPage(page);
    await arePage.goto();
  });

  test('TC-ARE-015: Delete 버튼이 존재하는 상태에서 새로고침하면 0개로 초기화됨 @P0 @state-persistence @regression', async () => {
    await test.step('사전 조건으로 Add Element를 5회 클릭한다', async () => {
      await arePage.addElements(counts.five);
    });

    await test.step('Delete 버튼이 5개인지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(counts.five);
    });

    await test.step('페이지를 새로고침한다', async () => {
      await arePage.reload();
    });

    await test.step('새로고침 후 Delete 버튼이 0개로 초기화되었는지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(0);
    });
  });

  test('TC-ARE-016: 새로고침 후 Add 클릭 시 이전 카운트가 이어지지 않고 1개부터 시작함 @P1 @state-persistence @negative @regression', async () => {
    await test.step('사전 조건으로 Add Element를 7회 클릭한다', async () => {
      await arePage.addElements(counts.seven);
    });

    await test.step('Delete 버튼이 7개인지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(counts.seven);
    });

    await test.step('페이지를 새로고침한다', async () => {
      await arePage.reload();
    });

    await test.step('새로고침 후 Delete 버튼이 0개로 초기화되었는지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(0);
    });

    await test.step('Add Element를 1회 클릭한다', async () => {
      await arePage.addElements(1);
    });

    await test.step('이전 카운트가 이어지지 않고 1개부터 새로 시작하는지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(counts.single);
    });
  });

  test('TC-ARE-017: 같은 URL을 새 탭에서 재접속하면 0개로 초기화된 상태로 표시됨 @P1 @state-persistence @regression', async ({ context }) => {
    await test.step('기존 탭에서 Add Element를 4회 클릭한다', async () => {
      await arePage.addElements(counts.fourTabState);
    });

    await test.step('기존 탭의 Delete 버튼이 4개인지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(counts.fourTabState);
    });

    let newTab: import('@playwright/test').Page;
    let newTabPage: AddRemoveElementsPage;

    await test.step('같은 컨텍스트에서 새 탭을 열어 같은 URL에 접속한다', async () => {
      newTab = await context.newPage();
      newTabPage = new AddRemoveElementsPage(newTab);
      await newTab.goto(FULL_URL);
    });

    await test.step('새 탭의 Delete 버튼이 0개인지 확인한다', async () => {
      await expect(newTabPage.getDeleteButtons()).toHaveCount(0);
    });

    await test.step('새 탭을 닫는다', async () => {
      await newTab.close();
    });

    await test.step('기존 탭은 여전히 4개로 유지되는지 확인한다', async () => {
      await expect(arePage.getDeleteButtons()).toHaveCount(counts.fourTabState);
    });
  });

  test('TC-ARE-018: 한 탭의 상태가 독립된 다른 컨텍스트/세션에 공유되지 않음 @P1 @state-persistence @negative @regression', async () => {
    let browser!: import('@playwright/test').Browser;
    let contextA!: import('@playwright/test').BrowserContext;
    let contextB!: import('@playwright/test').BrowserContext;
    let tabA!: AddRemoveElementsPage;
    let tabB!: AddRemoveElementsPage;

    await test.step('독립된 두 브라우저 컨텍스트(쿠키/세션 미공유)를 생성한다', async () => {
      browser = await chromium.launch();
      contextA = await browser.newContext();
      contextB = await browser.newContext();
    });

    try {
      await test.step('탭 A에서 Add Element를 6회 클릭한다', async () => {
        const pageA = await contextA.newPage();
        tabA = new AddRemoveElementsPage(pageA);
        await pageA.goto(FULL_URL);
        await tabA.addElements(counts.sixTabState);
      });

      await test.step('탭 A의 Delete 버튼이 6개인지 확인한다', async () => {
        await expect(tabA.getDeleteButtons()).toHaveCount(counts.sixTabState);
      });

      await test.step('독립 컨텍스트인 탭 B에서 같은 URL에 접속한다', async () => {
        const pageB = await contextB.newPage();
        tabB = new AddRemoveElementsPage(pageB);
        await pageB.goto(FULL_URL);
      });

      await test.step('탭 B의 Delete 버튼이 0개인지 확인한다', async () => {
        await expect(tabB.getDeleteButtons()).toHaveCount(0);
      });

      await test.step('탭 A는 여전히 6개로 유지되는지 확인한다', async () => {
        await expect(tabA.getDeleteButtons()).toHaveCount(counts.sixTabState);
      });
    } finally {
      await contextA.close();
      await contextB.close();
      await browser.close();
    }
  });
});
