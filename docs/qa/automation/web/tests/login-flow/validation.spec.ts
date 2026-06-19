import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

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
    await test.step('두 필드를 비운 채 로그인을 시도한다', async () => {
      await loginPage.login('', '');
    });

    await test.step('잘못된 username 에러 메시지를 확인한다', async () => {
      expect(await loginPage.getErrorMessage()).toContain(INVALID_USERNAME_TEXT);
    });

    await test.step('URL이 로그인 페이지로 유지되는지 확인한다', async () => {
      await expect(page).toHaveURL(/.*\/login/);
    });
  });

  test('TC-WEB-013: Username만 비어 있을 때 로그인 차단 @P1 @validation', async ({ page }) => {
    await test.step('username을 비운 채 로그인을 시도한다', async () => {
      await loginPage.login('', 'anypassword');
    });

    await test.step('잘못된 username 에러 메시지를 확인한다', async () => {
      expect(await loginPage.getErrorMessage()).toContain(INVALID_USERNAME_TEXT);
    });

    await test.step('URL이 로그인 페이지로 유지되는지 확인한다', async () => {
      await expect(page).toHaveURL(/.*\/login/);
    });
  });

  test('TC-WEB-014: Password만 비어 있을 때 로그인 차단 @P1 @validation', async ({ page }) => {
    await test.step('password를 비운 채 로그인을 시도한다', async () => {
      await loginPage.login('tomsmith', '');
    });

    await test.step('잘못된 password 에러 메시지를 확인한다', async () => {
      expect(await loginPage.getErrorMessage()).toContain(INVALID_PASSWORD_TEXT);
    });

    await test.step('URL이 로그인 페이지로 유지되는지 확인한다', async () => {
      await expect(page).toHaveURL(/.*\/login/);
    });
  });

  test('TC-WEB-015: 로그인 응답 시간 3초 이내 SLA 검증 @P1 @performance', async ({ page }) => {
    const start = Date.now();

    await test.step('유효한 자격증명으로 로그인을 시도한다', async () => {
      await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    });

    await test.step('URL이 secure area로 전환되는지 확인한다', async () => {
      await expect(page).toHaveURL(/.*\/secure/);
    });

    const elapsed = Date.now() - start;

    await test.step('로그인 응답 시간이 3초 SLA 이내인지 확인한다', async () => {
      expect(elapsed).toBeLessThan(SLA_MS);
    });
  });

  test('TC-WEB-016: 앞뒤 공백 포함 username 입력 시 로그인 실패 @P1 @validation @negative', async ({ page }) => {
    await test.step('앞뒤 공백이 포함된 username으로 로그인을 시도한다', async () => {
      await loginPage.login(' tomsmith', 'SuperSecretPassword!');
    });

    await test.step('잘못된 username 에러 메시지를 확인한다', async () => {
      expect(await loginPage.getErrorMessage()).toContain(INVALID_USERNAME_TEXT);
    });

    await test.step('URL이 로그인 페이지로 유지되는지 확인한다', async () => {
      await expect(page).toHaveURL(/.*\/login/);
    });
  });

  test('TC-WEB-017: 앞뒤 공백 포함 password 입력 시 로그인 실패 @P1 @validation @negative', async ({ page }) => {
    await test.step('앞뒤 공백이 포함된 password로 로그인을 시도한다', async () => {
      await loginPage.login('tomsmith', ' SuperSecretPassword!');
    });

    await test.step('잘못된 password 에러 메시지를 확인한다', async () => {
      expect(await loginPage.getErrorMessage()).toContain(INVALID_PASSWORD_TEXT);
    });

    await test.step('URL이 로그인 페이지로 유지되는지 확인한다', async () => {
      await expect(page).toHaveURL(/.*\/login/);
    });
  });
});
