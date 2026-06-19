import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

const VALID_USERNAME = 'tomsmith';
const VALID_PASSWORD = 'SuperSecretPassword!';
const LOGOUT_TEXT = 'You logged out of the secure area!';

test.describe('로그아웃 및 세션 보호', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
  });

  test('TC-WEB-008: /secure 페이지에서 로그아웃 성공 @P0 @auth @smoke', async ({ page }) => {
    await test.step('페이지에 접속하여 로그인한다', async () => {
      await loginPage.goto();
      await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    });

    await test.step('URL이 secure area인지 확인한다', async () => {
      await expect(page).toHaveURL(/.*\/secure/);
    });

    await test.step('로그아웃한다', async () => {
      await loginPage.logout();
    });

    await test.step('URL이 로그인 페이지로 이동했는지 확인한다', async () => {
      await expect(page).toHaveURL(/.*\/login/);
    });

    await test.step('로그아웃 성공 메시지를 확인한다', async () => {
      expect(await loginPage.getSuccessMessage()).toContain(LOGOUT_TEXT);
    });
  });

  test('TC-WEB-009: 비로그인 상태 /secure 직접 접근 차단 @P0 @security @session', async ({ page }) => {
    await test.step('비로그인 상태로 /secure에 직접 접근한다', async () => {
      await page.goto('/secure');
    });

    await test.step('URL이 로그인 페이지로 리다이렉트되는지 확인한다', async () => {
      await expect(page).toHaveURL(/.*\/login/);
    });
  });

  test('TC-WEB-010: 로그아웃 후 뒤로 가기로 /secure 재접근 차단 @P0 @security @session', async ({ page }) => {
    await test.step('페이지에 접속하여 로그인한다', async () => {
      await loginPage.goto();
      await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    });

    await test.step('URL이 secure area인지 확인한다', async () => {
      await expect(page).toHaveURL(/.*\/secure/);
    });

    await test.step('로그아웃한다', async () => {
      await loginPage.logout();
    });

    await test.step('URL이 로그인 페이지로 이동했는지 확인한다', async () => {
      await expect(page).toHaveURL(/.*\/login/);
    });

    await test.step('브라우저 뒤로 가기를 수행한다', async () => {
      await page.goBack();
    });

    await test.step('로그아웃 버튼이 보이지 않아 secure area에 재접근되지 않았는지 확인한다', async () => {
      const logoutButtonVisible = await page.locator('.button.secondary').isVisible();
      expect(logoutButtonVisible).toBe(false);
    });
  });

  test('TC-WEB-011: 로그아웃 후 /secure URL 직접 입력 재접근 차단 @P0 @security @session', async ({ page }) => {
    await test.step('페이지에 접속하여 로그인한다', async () => {
      await loginPage.goto();
      await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    });

    await test.step('URL이 secure area인지 확인한다', async () => {
      await expect(page).toHaveURL(/.*\/secure/);
    });

    await test.step('로그아웃한다', async () => {
      await loginPage.logout();
    });

    await test.step('URL이 로그인 페이지로 이동했는지 확인한다', async () => {
      await expect(page).toHaveURL(/.*\/login/);
    });

    await test.step('/secure URL을 직접 입력하여 접근한다', async () => {
      await page.goto('/secure');
    });

    await test.step('URL이 로그인 페이지로 리다이렉트되는지 확인한다', async () => {
      await expect(page).toHaveURL(/.*\/login/);
    });
  });
});
