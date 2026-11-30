import type { Page } from '@playwright/test';
import { ApiTab } from '../components/ApiTab';
import { env, requireValue } from '../config/env';
import { BasePage } from './BasePage';

export class TechUserConfigPage extends BasePage {
  readonly apiTab: ApiTab;
  constructor(page: Page) {
    super(page);
    this.apiTab = new ApiTab(page);
  }
  async goto(): Promise<void> {
    await super.goto(requireValue('TECH_CONFIG_PATH', env.paths.techUserConfig));
  }
  async openApiTab(): Promise<ApiTab> {
    await this.goto();
    await this.apiTab.open();
    return this.apiTab;
  }
}
