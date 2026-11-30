import { expect, type Locator, type Page } from '@playwright/test';
import { ConfirmDialog } from './ConfirmDialog';

/**
 * One partner panel (e.g. "City Hive") on Tech User Config > API.
 * TODO(MCP): every locator below is provisional - refine once the UI is deployed.
 * All selectors live here so a UI change is a one-file fix.
 */
export class PartnerPanel {
  readonly root: Locator;
  private readonly confirmDialog: ConfirmDialog;

  constructor(private readonly page: Page, readonly partnerName: string) {
    this.root = page
      .locator('[data-testid="partner-panel"], .partner-panel, section, fieldset')
      .filter({ has: page.getByText(partnerName, { exact: true }) })
      .last();
    this.confirmDialog = new ConfirmDialog(page);
  }

  // ---- locators -----------------------------------------------------------
  get enabledToggle(): Locator { return this.root.getByRole('switch').or(this.root.getByRole('checkbox', { name: /enabled/i })).first(); }
  endpoint(name: string): Locator { return this.root.getByRole('checkbox', { name: new RegExp(name, 'i') }); }
  comingSoon(name: string): Locator { return this.root.getByText(new RegExp(`${name}.*(coming soon)|(coming soon).*${name}`, 'i')); }
  get keyField(): Locator { return this.root.getByLabel(/api key/i).first(); }
  get createdDate(): Locator { return this.root.getByText(/created/i).first(); }
  get lastUsed(): Locator { return this.root.getByText(/last used/i).first(); }
  get generateButton(): Locator { return this.root.getByRole('button', { name: /generate key/i }); }
  get showButton(): Locator { return this.root.getByRole('button', { name: /^show$/i }); }
  get regenerateButton(): Locator { return this.root.getByRole('button', { name: /regenerate/i }); }
  get revokeButton(): Locator { return this.root.getByRole('button', { name: /revoke/i }); }
  get removeButton(): Locator { return this.root.getByRole('button', { name: /remove partner/i }); }
  get inventorySettings(): Locator { return this.root.getByText(/inventory settings/i); } // Q-11

  // ---- state --------------------------------------------------------------
  async isEnabled(): Promise<boolean> { return this.enabledToggle.isChecked(); }
  async hasKey(): Promise<boolean> { return this.keyField.isVisible(); }

  async isKeyMasked(): Promise<boolean> {
    const type = await this.keyField.getAttribute('type');
    if (type === 'password') return true;
    const value = (await this.keyField.inputValue().catch(() => this.keyField.innerText())).trim();
    return /^[•*●·]+$/.test(value) || /[•*●]{4,}/.test(value);
  }

  // ---- actions ------------------------------------------------------------
  async setEnabled(on: boolean): Promise<void> {
    if ((await this.isEnabled()) !== on) await this.enabledToggle.click();
    await expect(this.enabledToggle).toBeChecked({ checked: on });
  }

  async generateKey(): Promise<void> {
    await this.generateButton.click();
    await expect(this.keyField).toBeVisible();
  }

  /** Clicks Show (if present) and returns the plain key. */
  async revealKey(): Promise<string> {
    if (await this.showButton.isVisible()) await this.showButton.click();
    const value = (await this.keyField.inputValue().catch(() => this.keyField.innerText())).trim();
    expect(value, 'revealed API key').not.toMatch(/^[•*●·]+$/);
    return value;
  }

  async regenerate(confirm = true): Promise<void> {
    await this.regenerateButton.click();
    confirm ? await this.confirmDialog.confirm() : await this.confirmDialog.cancel();
  }

  async revoke(confirm = true): Promise<void> {
    await this.revokeButton.click();
    confirm ? await this.confirmDialog.confirm() : await this.confirmDialog.cancel();
  }

  async remove(confirm = true): Promise<void> {
    await this.removeButton.click();
    confirm ? await this.confirmDialog.confirm() : await this.confirmDialog.cancel();
  }
}
