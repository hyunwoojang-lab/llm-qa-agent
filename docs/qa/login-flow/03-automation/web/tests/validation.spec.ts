import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

const VALID_USERNAME = 'tomsmith';
const VALID_PASSWORD = 'SuperSecretPassword!';
const INVALID_USERNAME_TEXT = 'Your username is invalid!';
const INVALID_PASSWORD_TEXT = 'Your password is invalid!';
const SLA_MS = 3000;

test.describe('입력 검증 및 성능', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('TC-WEB-012: 두 필드 모두 비어 있을 때 로그인 차단 @P1 @validation', async ({ page }) => {
    await loginPage.login('', '');

    expect(await loginPage.getErrorMessage()).toContain(INVALID_USERNAME_TEXT);
    await expect(page).toHaveURL(/.*\/login/);
  });

  test('TC-WEB-013: Username만 비어 있을 때 로그인 차단 @P1 @validation', async ({ page }) => {
    await loginPage.login('', 'anypassword');

    expect(await loginPage.getErrorMessage()).toContain(INVALID_USERNAME_TEXT);
    await expect(page).toHaveURL(/.*\/login/);
  });

  test('TC-WEB-014: Password만 비어 있을 때 로그인 차단 @P1 @validation', async ({ page }) => {
    await loginPage.login('tomsmith', '');

    expect(await loginPage.getErrorMessage()).toContain(INVALID_PASSWORD_TEXT);
    await expect(page).toHaveURL(/.*\/login/);
  });

  test('TC-WEB-015: 로그인 응답 시간 3초 이내 SLA 검증 @P1 @performance', async ({ page }) => {
    const start = Date.now();
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    await expect(page).toHaveURL(/.*\/secure/);
    const elapsed = Date.now() - start;

    expect(elapsed).toBeLessThan(SLA_MS);
  });

  test('TC-WEB-016: 앞뒤 공백 포함 username 입력 시 로그인 실패 @P1 @validation @negative', async ({ page }) => {
    await loginPage.login(' tomsmith', 'SuperSecretPassword!');

    expect(await loginPage.getErrorMessage()).toContain(INVALID_USERNAME_TEXT);
    await expect(page).toHaveURL(/.*\/login/);
  });

  test('TC-WEB-017: 앞뒤 공백 포함 password 입력 시 로그인 실패 @P1 @validation @negative', async ({ page }) => {
    await loginPage.login('tomsmith', ' SuperSecretPassword!');

    expect(await loginPage.getErrorMessage()).toContain(INVALID_PASSWORD_TEXT);
    await expect(page).toHaveURL(/.*\/login/);
  });
});
