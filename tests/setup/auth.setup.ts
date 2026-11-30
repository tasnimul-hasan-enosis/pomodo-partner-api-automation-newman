import fs from 'fs';
import path from 'path';
import { test as setup } from '@playwright/test';
import { env } from '../../src/config/env';
import { LoginPage } from '../../src/pages/LoginPage';
import { loadBlockers } from '../../src/testcases/registry';

/**
 * Logs in once per role and stores the session in .auth/*.json.
 * Skipped (before any browser is launched) while the UI is not deployed (FEAT-UI)
 * or the role's credentials are missing from .env.
 */
const uiNotReady = (loadBlockers().blockers['FEAT-UI']?.status ?? 'open') === 'open';

for (const role of ['tech', 'merchant'] as const) {
  const { username, password } = env.users[role];

  setup.describe(`[SETUP] ${role}`, () => {
    setup.skip(uiNotReady, 'Blocked by: FEAT-UI');
    setup.skip(!username || !password, `No ${role.toUpperCase()}_USER / ${role.toUpperCase()}_PASSWORD in .env`);

    setup(`authenticate ${role} user`, async ({ page }) => {
      await new LoginPage(page).login(username, password);
      fs.mkdirSync(path.dirname(env.authState[role]), { recursive: true });
      await page.context().storageState({ path: env.authState[role] });
    });
  });
}
