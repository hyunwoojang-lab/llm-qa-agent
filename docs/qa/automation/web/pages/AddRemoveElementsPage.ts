import { Page, Locator } from '@playwright/test';

/**
 * Add/Remove Elements 페이지의 Page Object.
 *
 * 대상: https://the-internet.herokuapp.com/add_remove_elements/
 *
 * 페이지 구조 요약:
 * - "Add Element" 버튼: button[onclick='addElement()']
 * - 추가되는 Delete 버튼: #elements 컨테이너 내부의 button.added-manually
 *
 * 핵심 사양(known-behavior):
 * - addElement()는 컨테이너의 "마지막"에 새 버튼을 append 한다.
 * - deleteElement()는 클릭한 버튼이 아니라, 컨테이너의 "첫 번째" 버튼을 항상 제거한다.
 *   따라서 어떤 위치의 Delete 버튼을 클릭하든 가장 먼저 추가된(첫 번째) 버튼이 사라진다.
 *
 * 검증(assertion)은 이 클래스에 두지 않고 테스트 코드 측에서 수행한다.
 */
export class AddRemoveElementsPage {
  private readonly page: Page;
  private readonly addButton: Locator;
  private readonly deleteButtons: Locator;

  constructor(page: Page) {
    this.page = page;
    // Add Element 버튼은 접근성 role(button) + 이름("Add Element")으로 안정적으로 식별
    this.addButton = page.getByRole('button', { name: 'Add Element' });
    // 추가된 Delete 버튼들. DOM 추가 순서가 곧 화면 순서다.
    this.deleteButtons = page.locator('#elements button.added-manually');
  }

  /** 대상 페이지로 이동한다. baseURL은 playwright.config.ts에서 주입된다. */
  async goto(): Promise<void> {
    await this.page.goto('/add_remove_elements/');
  }

  /** Add Element 버튼을 지정 횟수만큼 클릭한다(기본 1회). */
  async addElements(times: number = 1): Promise<void> {
    for (let i = 0; i < times; i += 1) {
      await this.addButton.click();
    }
  }

  /** 키보드만으로 Add Element 버튼을 활성화한다(Tab 포커스 → Enter). */
  async addElementWithKeyboard(): Promise<void> {
    await this.addButton.focus();
    await this.addButton.press('Enter');
  }

  /** index 위치(0-based)의 Delete 버튼을 클릭한다. */
  async clickDeleteAt(index: number): Promise<void> {
    await this.deleteButtons.nth(index).click();
  }

  /** 화면상 마지막(가장 최근에 추가된) Delete 버튼을 클릭한다. */
  async clickLastDelete(): Promise<void> {
    await this.deleteButtons.last().click();
  }

  /** 키보드만으로 첫 번째 Delete 버튼을 활성화한다(포커스 → Space). */
  async deleteFirstWithKeyboard(): Promise<void> {
    const firstDelete = this.deleteButtons.first();
    await firstDelete.focus();
    await firstDelete.press('Space');
  }

  /** 현재 #elements 내 Delete 버튼 개수를 반환한다. */
  async getDeleteCount(): Promise<number> {
    return this.deleteButtons.count();
  }

  /** 검증에 사용할 Delete 버튼 Locator를 노출한다(테스트 측 expect용). */
  getDeleteButtons(): Locator {
    return this.deleteButtons;
  }

  /** Add Element 버튼 Locator를 노출한다(포커스/활성화 검증용). */
  getAddButton(): Locator {
    return this.addButton;
  }

  /** 페이지를 새로고침한다. */
  async reload(): Promise<void> {
    await this.page.reload();
  }
}
