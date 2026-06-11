import { Page, Locator } from '@playwright/test';

export class LoginPage {
  private readonly page: Page;
  private readonly usernameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly errorMessage: Locator;
  private readonly successMessage: Locator;
  private readonly logoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator('#username');
    this.passwordInput = page.locator('#password');
    this.loginButton = page.locator('button[type="submit"]');
    this.errorMessage = page.locator('#flash.error');
    this.successMessage = page.locator('#flash.success');
    this.logoutButton = page.locator('.button.secondary');
  }

  async goto(): Promise<void> {
    await this.page.goto('/login');
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async loginWithEnter(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.passwordInput.press('Enter');
  }

  async getErrorMessage(): Promise<string> {
    return (await this.errorMessage.textContent()) ?? '';
  }

  async getSuccessMessage(): Promise<string> {
    return (await this.successMessage.textContent()) ?? '';
  }

  async logout(): Promise<void> {
    await this.logoutButton.click();
  }

  async getUsernameValue(): Promise<string> {
    return this.usernameInput.inputValue();
  }

  async getPasswordValue(): Promise<string> {
    return this.passwordInput.inputValue();
  }

  async getPasswordInputType(): Promise<string> {
    return (await this.passwordInput.getAttribute('type')) ?? '';
  }

  async focusUsername(): Promise<void> {
    await this.usernameInput.focus();
  }

  async focusPassword(): Promise<void> {
    await this.passwordInput.focus();
  }

  async focusLoginButton(): Promise<void> {
    await this.loginButton.focus();
  }
}
