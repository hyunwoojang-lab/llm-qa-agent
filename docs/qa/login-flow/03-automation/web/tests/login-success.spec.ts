import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

const VALID_USERNAME = 'tomsmith';
const VALID_PASSWORD = 'SuperSecretPassword!';
const SUCCESS_TEXT = 'You logged into a secure area!';

test.describe('로그인 성공', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('TC-WEB-001: 유효한 자격증명으로 로그인 성공 @P0 @smoke @auth @happy-path', async ({ page }) => {
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);

    await expect(page).toHaveURL(/.*\/secure/);
    expect(await loginPage.getSuccessMessage()).toContain(SUCCESS_TEXT);
  });

  test('TC-WEB-002: Enter 키로 로그인 성공 @P1 @auth', async ({ page }) => {
    await loginPage.loginWithEnter(VALID_USERNAME, VALID_PASSWORD);

    await expect(page).toHaveURL(/.*\/secure/);
    expect(await loginPage.getSuccessMessage()).toContain(SUCCESS_TEXT);
  });
});
