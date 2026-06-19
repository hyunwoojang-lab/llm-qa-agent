import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

const INVALID_USERNAME_TEXT = 'Your username is invalid!';
const INVALID_PASSWORD_TEXT = 'Your password is invalid!';

test.describe('로그인 실패', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('TC-WEB-003: 대소문자 변형 username으로 로그인 실패 @P1 @auth @negative', async ({ page }) => {
    await test.step('대소문자가 변형된 username으로 로그인을 시도한다', async () => {
      await loginPage.login('TomSmith', 'SuperSecretPassword!');
    });

    await test.step('잘못된 username 에러 메시지를 확인한다', async () => {
      expect(await loginPage.getErrorMessage()).toContain(INVALID_USERNAME_TEXT);
    });

    await test.step('URL이 로그인 페이지로 유지되는지 확인한다', async () => {
      await expect(page).toHaveURL(/.*\/login/);
    });
  });

  test('TC-WEB-004: 대소문자 변형 password로 로그인 실패 @P1 @auth @negative', async ({ page }) => {
    await test.step('대소문자가 변형된 password로 로그인을 시도한다', async () => {
      await loginPage.login('tomsmith', 'supersecretpassword!');
    });

    await test.step('잘못된 password 에러 메시지를 확인한다', async () => {
      expect(await loginPage.getErrorMessage()).toContain(INVALID_PASSWORD_TEXT);
    });

    await test.step('URL이 로그인 페이지로 유지되는지 확인한다', async () => {
      await expect(page).toHaveURL(/.*\/login/);
    });
  });

  test('TC-WEB-005: 존재하지 않는 username으로 로그인 실패 @P0 @auth @negative', async ({ page }) => {
    await test.step('존재하지 않는 username으로 로그인을 시도한다', async () => {
      await loginPage.login('invaliduser', 'anypassword');
    });

    await test.step('잘못된 username 에러 메시지를 확인한다', async () => {
      expect(await loginPage.getErrorMessage()).toContain(INVALID_USERNAME_TEXT);
    });

    await test.step('URL이 로그인 페이지로 유지되는지 확인한다', async () => {
      await expect(page).toHaveURL(/.*\/login/);
    });
  });

  test('TC-WEB-006: 로그인 실패 후 두 입력 필드 초기화 확인 @P1 @auth @ui', async () => {
    await test.step('존재하지 않는 username으로 로그인을 시도한다', async () => {
      await loginPage.login('invaliduser', 'anypassword');
    });

    await test.step('잘못된 username 에러 메시지를 확인한다', async () => {
      expect(await loginPage.getErrorMessage()).toContain(INVALID_USERNAME_TEXT);
    });

    await test.step('username과 password 입력 필드가 초기화되었는지 확인한다', async () => {
      expect(await loginPage.getUsernameValue()).toBe('');
      expect(await loginPage.getPasswordValue()).toBe('');
    });
  });

  test('TC-WEB-007: 유효한 username에 잘못된 password로 로그인 실패 @P0 @auth @negative', async ({ page }) => {
    await test.step('유효한 username과 잘못된 password로 로그인을 시도한다', async () => {
      await loginPage.login('tomsmith', 'wrongpassword');
    });

    await test.step('잘못된 password 에러 메시지를 확인한다', async () => {
      expect(await loginPage.getErrorMessage()).toContain(INVALID_PASSWORD_TEXT);
    });

    await test.step('URL이 로그인 페이지로 유지되는지 확인한다', async () => {
      await expect(page).toHaveURL(/.*\/login/);
    });
  });
});
