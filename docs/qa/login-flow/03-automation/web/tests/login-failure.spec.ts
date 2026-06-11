import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

const INVALID_USERNAME_TEXT = 'Your username is invalid!';
const INVALID_PASSWORD_TEXT = 'Your password is invalid!';

test.describe('로그인 실패', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('TC-WEB-003: 대소문자 변형 username으로 로그인 실패 @P1 @auth @negative', async ({ page }) => {
    await loginPage.login('TomSmith', 'SuperSecretPassword!');

    expect(await loginPage.getErrorMessage()).toContain(INVALID_USERNAME_TEXT);
    await expect(page).toHaveURL(/.*\/login/);
  });

  test('TC-WEB-004: 대소문자 변형 password로 로그인 실패 @P1 @auth @negative', async ({ page }) => {
    await loginPage.login('tomsmith', 'supersecretpassword!');

    expect(await loginPage.getErrorMessage()).toContain(INVALID_PASSWORD_TEXT);
    await expect(page).toHaveURL(/.*\/login/);
  });

  test('TC-WEB-005: 존재하지 않는 username으로 로그인 실패 @P0 @auth @negative', async ({ page }) => {
    await loginPage.login('invaliduser', 'anypassword');

    expect(await loginPage.getErrorMessage()).toContain(INVALID_USERNAME_TEXT);
    await expect(page).toHaveURL(/.*\/login/);
  });

  test('TC-WEB-006: 로그인 실패 후 두 입력 필드 초기화 확인 @P1 @auth @ui', async () => {
    await loginPage.login('invaliduser', 'anypassword');

    expect(await loginPage.getErrorMessage()).toContain(INVALID_USERNAME_TEXT);
    expect(await loginPage.getUsernameValue()).toBe('');
    expect(await loginPage.getPasswordValue()).toBe('');
  });

  test('TC-WEB-007: 유효한 username에 잘못된 password로 로그인 실패 @P0 @auth @negative', async ({ page }) => {
    await loginPage.login('tomsmith', 'wrongpassword');

    expect(await loginPage.getErrorMessage()).toContain(INVALID_PASSWORD_TEXT);
    await expect(page).toHaveURL(/.*\/login/);
  });
});
