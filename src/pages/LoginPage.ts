import { expect, type Locator, type Page } from '@playwright/test';
import { env } from '../config/env';
import { BasePage } from './BasePage';

/** TODO(MCP): confirm labels/roles against the real login screen. */
export class LoginPage extends BasePage {
  private readonly username: Locator;
  private readonly password: Locator;
  private readonly submit: Locator;

  constructor(page: Page) {
    super(page);
    this.username = page.getByLabel(/user ?name|e-?mail|login/i).first();
    this.password = page.getByLabel(/password/i).first();
    this.submit = page.getByRole('button', { name: /log ?in|sign ?in/i });
  }

  async login(username: string, password: string): Promise<void> {
    await this.goto(env.paths.login);
    await this.username.fill(username);
    await this.password.fill(password);
    await this.submit.click();
    await expect(this.password).toBeHidden();
  }
}
