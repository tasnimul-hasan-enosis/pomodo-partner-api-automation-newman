import { type Locator, type Page } from '@playwright/test';

/** Read-only "API Info" fieldset in Company Details > Web Info. TODO(MCP): provisional locators. */
export class ApiInfoFieldset {
  readonly root: Locator;
  readonly giftCardFieldset: Locator;

  constructor(private readonly page: Page) {
    this.root = page.locator('fieldset').filter({ hasText: /api info/i }).first();
    this.giftCardFieldset = page.locator('fieldset').filter({ hasText: /gift card info/i }).first();
  }

  partner(name: string): Locator { return this.root.locator('section, div').filter({ hasText: name }).last(); }
  statusOf(name: string): Locator { return this.partner(name).getByText(/enabled|disabled/i).first(); }
  keyField(name: string): Locator { return this.partner(name).getByLabel(/api key/i).first(); }
  showButton(name: string): Locator { return this.partner(name).getByRole('button', { name: /^show$/i }); }
  copyButton(name: string): Locator { return this.partner(name).getByRole('button', { name: /copy/i }); }
  lastUsed(name: string): Locator { return this.partner(name).getByText(/last used/i).first(); }
  get contactSupportNote(): Locator { return this.root.getByText(/contact (pomodo )?support/i); }
  get managementControls(): Locator {
    return this.root.getByRole('button', { name: /add|generate|regenerate|revoke|remove|edit/i });
  }

  /** True when API Info is rendered below Gift Card Info (compares vertical position). */
  async isBelowGiftCardInfo(): Promise<boolean> {
    const [api, gift] = await Promise.all([this.root.boundingBox(), this.giftCardFieldset.boundingBox()]);
    return !!api && !!gift && api.y > gift.y;
  }
}
