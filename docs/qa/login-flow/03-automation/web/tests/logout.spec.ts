import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

const VALID_USERNAME = 'tomsmith';
const VALID_PASSWORD = 'SuperSecretPassword!';
const LOGOUT_TEXT = 'You logged out of the secure area!';

test.describe('로그아웃 및 세션 보호', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
  });

  test('TC-WEB-008: /secure 페이지에서 로그아웃 성공 @P0 @auth @smoke', async ({ page }) => {
    await loginPage.goto();
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    await expect(page).toHaveURL(/.*\/secure/);

    await loginPage.logout();

    await expect(page).toHaveURL(/.*\/login/);
    expect(await loginPage.getSuccessMessage()).toContain(LOGOUT_TEXT);
  });

  test('TC-WEB-009: 비로그인 상태 /secure 직접 접근 차단 @P0 @security @session', async ({ page }) => {
    await page.goto('/secure');

    await expect(page).toHaveURL(/.*\/login/);
  });

  test('TC-WEB-010: 로그아웃 후 뒤로 가기로 /secure 재접근 차단 @P0 @security @session', async ({ page }) => {
    await loginPage.goto();
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    await expect(page).toHaveURL(/.*\/secure/);

    await loginPage.logout();
    await expect(page).toHaveURL(/.*\/login/);

    await page.goBack();

    const logoutButtonVisible = await page.locator('.button.secondary').isVisible();
    expect(logoutButtonVisible).toBe(false);
  });

  test('TC-WEB-011: 로그아웃 후 /secure URL 직접 입력 재접근 차단 @P0 @security @session', async ({ page }) => {
    await loginPage.goto();
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    await expect(page).toHaveURL(/.*\/secure/);

    await loginPage.logout();
    await expect(page).toHaveURL(/.*\/login/);

    await page.goto('/secure');

    await expect(page).toHaveURL(/.*\/login/);
  });
});
