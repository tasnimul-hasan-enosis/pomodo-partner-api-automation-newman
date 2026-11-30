import { expect, type Locator, type Page } from '@playwright/test';
import { PartnerPanel } from './PartnerPanel';

/** The API tab of Tech User Config. TODO(MCP): provisional locators. */
export class ApiTab {
  constructor(private readonly page: Page) {}

  get tabHeader(): Locator { return this.page.getByRole('tab', { name: /^api$/i }); }
  get partnerDropdown(): Locator { return this.page.getByRole('combobox', { name: /partner/i }); }
  get addPartnerButton(): Locator { return this.page.getByRole('button', { name: /add partner/i }); }

  async open(): Promise<void> {
    await this.tabHeader.click();
    await expect(this.addPartnerButton).toBeVisible();
  }

  async partnerOptions(): Promise<string[]> {
    return (await this.partnerDropdown.locator('option').allInnerTexts()).map((t) => t.trim());
  }

  panel(name: string): PartnerPanel { return new PartnerPanel(this.page, name); }

  async hasPanel(name: string): Promise<boolean> { return this.panel(name).root.isVisible(); }

  async addPartner(name: string): Promise<PartnerPanel> {
    await this.partnerDropdown.selectOption({ label: name });
    await this.addPartnerButton.click();
    const panel = this.panel(name);
    await expect(panel.root).toBeVisible();
    return panel;
  }

  async removePartnerIfPresent(name: string): Promise<void> {
    if (await this.hasPanel(name)) await this.panel(name).remove(true);
  }
}
