import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

test.describe('Tech User Config > API tab', () => {
  test(tc('01-PAI-TAB-01'), async ({ apiTab }) => {
    await expect(apiTab.tabHeader).toBeVisible();
    await expect(apiTab.partnerDropdown).toBeVisible();
    await expect(apiTab.addPartnerButton).toBeVisible();
  });

  test(tc('02-PAI-TAB-02'), async ({ apiTab }) => {
    await apiTab.removePartnerIfPresent(env.partnerName);
    expect(await apiTab.partnerOptions()).toContain(env.partnerName);
    const panel = await apiTab.addPartner(env.partnerName);
    await expect(panel.root).toBeVisible();
    await panel.remove(true);
  });

  test(tc('03-PAI-TAB-03'), async ({ freshPartner }) => {
    expect(await freshPartner.isEnabled()).toBe(false);
  });

  test(tc('04-PAI-TAB-04'), async ({ freshPartner, techUi }) => {
    await freshPartner.setEnabled(true);
    await techUi.reload();
    await techUi.apiTab.open();
    expect(await techUi.apiTab.panel(env.partnerName).isEnabled()).toBe(true);
    await techUi.apiTab.panel(env.partnerName).setEnabled(false);
  });

  test(tc('05-PAI-TAB-05'), async ({ freshPartner }) => {
    await expect(freshPartner.endpoint('Inventory')).toBeEnabled();
    for (const name of ['Customers', 'Transactions']) {
      await expect(freshPartner.endpoint(name)).toBeDisabled();
      await expect(freshPartner.comingSoon(name)).toBeVisible();
    }
  });

  test(tc('08-PAI-KEY-01'), async ({ freshPartner }) => {
    await freshPartner.generateKey();
    expect(await freshPartner.isKeyMasked()).toBe(true);
    await expect(freshPartner.createdDate).toBeVisible();
    await expect(freshPartner.showButton).toBeVisible();
    await expect(freshPartner.regenerateButton).toBeVisible();
    await expect(freshPartner.revokeButton).toBeVisible();
    await expect(freshPartner.generateButton).toBeHidden();
  });

  test(tc('09-PAI-KEY-02'), async ({ freshPartner }) => {
    await freshPartner.generateKey();
    expect(await freshPartner.isKeyMasked()).toBe(true);
    const key = await freshPartner.revealKey();
    expect(key.length).toBeGreaterThan(10);
  });

  test(tc('10-PAI-KEY-03'), async ({ freshPartner }) => {
    await freshPartner.generateKey();
    const original = await freshPartner.revealKey();
    await freshPartner.regenerate(false);
    expect(await freshPartner.revealKey()).toBe(original);
    await freshPartner.regenerate(true);
    expect(await freshPartner.revealKey()).not.toBe(original);
  });

  test(tc('11-PAI-KEY-04'), async ({ freshPartner }) => {
    await freshPartner.generateKey();
    await freshPartner.revoke(false);
    await expect(freshPartner.keyField).toBeVisible();
    await freshPartner.revoke(true);
    await expect(freshPartner.generateButton).toBeVisible();
    await expect(freshPartner.keyField).toBeHidden();
  });

  test(tc('06-PAI-TAB-06'), async ({ apiTab, freshPartner }) => {
    await freshPartner.remove(false);
    expect(await apiTab.hasPanel(env.partnerName)).toBe(true);
    await freshPartner.remove(true);
    expect(await apiTab.hasPanel(env.partnerName)).toBe(false);
  });

  test(tc('07-PAI-TAB-07'), async ({ freshPartner }) => {
    // Q-11: define interactions once "inventory settings" is clarified.
    await expect(freshPartner.inventorySettings).toBeVisible();
  });
});
