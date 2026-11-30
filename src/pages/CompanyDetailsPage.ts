import type { Page } from '@playwright/test';
import { ApiInfoFieldset } from '../components/ApiInfoFieldset';
import { env, requireValue } from '../config/env';
import { BasePage } from './BasePage';

export class CompanyDetailsPage extends BasePage {
  readonly apiInfo: ApiInfoFieldset;
  constructor(page: Page) {
    super(page);
    this.apiInfo = new ApiInfoFieldset(page);
  }
  async goto(): Promise<void> {
    await super.goto(requireValue('COMPANY_DETAILS_PATH', env.paths.companyDetails));
  }
  /** TODO(MCP): confirm the Web Info tab locator. */
  async openWebInfo(): Promise<ApiInfoFieldset> {
    await this.goto();
    await this.page.getByRole('tab', { name: /web info/i }).click();
    return this.apiInfo;
  }
}
