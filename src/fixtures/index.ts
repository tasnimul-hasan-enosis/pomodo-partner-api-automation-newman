import { test as base, expect, type Page } from '@playwright/test';
import { PartnerApiClient } from '../api/PartnerApiClient';
import type { ApiTab } from '../components/ApiTab';
import type { ApiInfoFieldset } from '../components/ApiInfoFieldset';
import type { PartnerPanel } from '../components/PartnerPanel';
import { env } from '../config/env';
import { CompanyDetailsPage } from '../pages/CompanyDetailsPage';
import { TechUserConfigPage } from '../pages/TechUserConfigPage';
import { TestDataProvider, UnimplementedTestData } from '../testdata/TestDataProvider';
import { extractTcIds, getTestCase, openBlockersFor } from '../testcases/registry';

type Fixtures = {
  /** Auto fixture: skips the test while any of its blockers (feature / query / test-data) is open. */
  enforceBlockers: void;
  techPage: Page;
  merchantPage: Page;
  techUi: TechUserConfigPage;
  merchantUi: CompanyDetailsPage;
  /** Tech user already on Tech User Config > API tab */
  apiTab: ApiTab;
  /** Merchant already on Company Details > Web Info */
  apiInfo: ApiInfoFieldset;
  /** A freshly added, clean partner panel (removed again after the test) */
  freshPartner: PartnerPanel;
  partnerApi: PartnerApiClient;
  testData: TestDataProvider;
};

const CLIPBOARD = ['clipboard-read', 'clipboard-write'];

export const test = base.extend<Fixtures>({
  enforceBlockers: [
    async ({}, use, testInfo) => {
      const id = extractTcIds(testInfo.title)[0];
      if (id) {
        const found = getTestCase(id);
        if (!found) throw new Error(`Test references unknown test case ${id}`);
        const open = openBlockersFor(found);
        if (open.length) testInfo.skip(true, `Blocked by: ${open.join(', ')}`);
      }
      await use();
    },
    { auto: true },
  ],

  techPage: async ({ browser, enforceBlockers }, use) => {
    const ctx = await browser.newContext({ storageState: env.authState.tech, permissions: CLIPBOARD });
    await use(await ctx.newPage());
    await ctx.close();
  },
  merchantPage: async ({ browser, enforceBlockers }, use) => {
    const ctx = await browser.newContext({ storageState: env.authState.merchant, permissions: CLIPBOARD });
    await use(await ctx.newPage());
    await ctx.close();
  },

  techUi: async ({ techPage }, use) => use(new TechUserConfigPage(techPage)),
  merchantUi: async ({ merchantPage }, use) => use(new CompanyDetailsPage(merchantPage)),

  apiTab: async ({ techUi }, use) => use(await techUi.openApiTab()),
  apiInfo: async ({ merchantUi }, use) => use(await merchantUi.openWebInfo()),

  freshPartner: async ({ apiTab }, use) => {
    await apiTab.removePartnerIfPresent(env.partnerName); // idempotent start
    const panel = await apiTab.addPartner(env.partnerName);
    await use(panel);
    await apiTab.removePartnerIfPresent(env.partnerName).catch(() => undefined); // best-effort cleanup
  },

  partnerApi: async ({ playwright, enforceBlockers }, use) => {
    const request = await playwright.request.newContext();
    await use(new PartnerApiClient(request));
    await request.dispose();
  },

  testData: async ({ enforceBlockers }, use) => use(new UnimplementedTestData()),
});

export { expect };
