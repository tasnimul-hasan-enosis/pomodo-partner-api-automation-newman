import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test.describe('Company Details > Web Info > API Info', () => {
  test(tc('12-PAI-INF-01'), async ({ apiInfo }) => {
    await expect(apiInfo.root).toBeVisible();
    expect(await apiInfo.isBelowGiftCardInfo()).toBe(true);
  });

  // 13-PAI-INF-02..015 need a partner + key prepared by a tech user (TD-01 decides how).
  test(tc('13-PAI-INF-02'), async ({ apiInfo }) => {
    const name = env.partnerName;
    await expect(apiInfo.statusOf(name)).toHaveText(/enabled/i);
    await expect(apiInfo.partner(name)).toContainText(/inventory/i);
    await expect(apiInfo.showButton(name)).toBeVisible();
    await expect(apiInfo.copyButton(name)).toBeVisible();
    await expect(apiInfo.lastUsed(name)).toBeVisible();
  });

  test(tc('14-PAI-INF-03'), async ({ apiInfo }) => {
    await expect(apiInfo.managementControls).toHaveCount(0);
    await expect(apiInfo.contactSupportNote).toBeVisible();
  });

  test(tc('15-PAI-INF-04'), async ({ apiInfo, merchantPage }) => {
    const name = env.partnerName;
    await apiInfo.showButton(name).click();
    const shown = await apiInfo.keyField(name).inputValue();
    await apiInfo.copyButton(name).click();
    expect(await merchantPage.evaluate(() => navigator.clipboard.readText())).toBe(shown);
  });
});
