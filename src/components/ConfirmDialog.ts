import { expect, type Locator, type Page } from '@playwright/test';

/** Generic confirmation dialog used by Regenerate / Revoke / Remove Partner. */
export class ConfirmDialog {
  readonly dialog: Locator;
  constructor(page: Page) {
    this.dialog = page.getByRole('dialog');
  }
  async confirm(): Promise<void> {
    await expect(this.dialog).toBeVisible();
    await this.dialog.getByRole('button', { name: /^(yes|confirm|ok|continue|regenerate|revoke|remove)/i }).click();
    await expect(this.dialog).toBeHidden();
  }
  async cancel(): Promise<void> {
    await expect(this.dialog).toBeVisible();
    await this.dialog.getByRole('button', { name: /^(no|cancel|close)/i }).click();
    await expect(this.dialog).toBeHidden();
  }
}
