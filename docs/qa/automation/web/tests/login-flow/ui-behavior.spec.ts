import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test.describe('UI 동작 및 접근성', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('TC-WEB-018: Password 필드 마스킹 처리 확인 @P2 @ui @security', async () => {
    await test.step('Password 입력 필드의 type 속성이 password인지 확인한다', async () => {
      expect(await loginPage.getPasswordInputType()).toBe('password');
    });
  });

  test('TC-WEB-019: Tab 키 포커스 순서 검증 @P2 @ui @accessibility', async ({ page }) => {
    await test.step('Tab 키를 1회 누른다', async () => {
      await page.keyboard.press('Tab');
    });

    await test.step('username 입력 필드에 포커스가 위치했는지 확인한다', async () => {
      await expect(page.locator('#username')).toBeFocused();
    });

    await test.step('Tab 키를 1회 더 누른다', async () => {
      await page.keyboard.press('Tab');
    });

    await test.step('password 입력 필드에 포커스가 위치했는지 확인한다', async () => {
      await expect(page.locator('#password')).toBeFocused();
    });

    await test.step('Tab 키를 1회 더 누른다', async () => {
      await page.keyboard.press('Tab');
    });

    await test.step('제출 버튼에 포커스가 위치했는지 확인한다', async () => {
      await expect(page.locator('button[type="submit"]')).toBeFocused();
    });
  });
});
