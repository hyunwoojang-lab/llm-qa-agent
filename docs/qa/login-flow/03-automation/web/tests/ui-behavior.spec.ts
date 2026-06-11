import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

test.describe('UI 동작 및 접근성', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('TC-WEB-018: Password 필드 마스킹 처리 확인 @P2 @ui @security', async () => {
    expect(await loginPage.getPasswordInputType()).toBe('password');
  });

  test('TC-WEB-019: Tab 키 포커스 순서 검증 @P2 @ui @accessibility', async ({ page }) => {
    await page.keyboard.press('Tab');
    await expect(page.locator('#username')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.locator('#password')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.locator('button[type="submit"]')).toBeFocused();
  });
});
