import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

/**
 * UI action -> API effect. Each test starts from a clean City Hive panel (freshPartner fixture).
 * Assumption A-01: a retailer-level key covers all locations.
 */
test.describe('API key lifecycle (UI -> API)', () => {
  test(tc('46-PAI-LIF-01'), async ({ freshPartner, partnerApi }) => {
    await freshPartner.setEnabled(true);
    await freshPartner.generateKey();
    const key = await freshPartner.revealKey();

    const res = await partnerApi.getInventory({ apiKey: key });
    expect(res.status).toBe(200);
    expect(typeof res.body.count).toBe('number');
    expect(Array.isArray(res.body.products)).toBe(true);
  });

  test(tc('47-PAI-LIF-02'), async ({ freshPartner, partnerApi }) => {
    await freshPartner.setEnabled(true);
    await freshPartner.generateKey();
    const oldKey = await freshPartner.revealKey();
    await freshPartner.regenerate(true);
    const newKey = await freshPartner.revealKey();

    expect(newKey).not.toBe(oldKey);
    expect((await partnerApi.getInventory({ apiKey: oldKey })).status).toBe(401);
    expect((await partnerApi.getInventory({ apiKey: newKey })).status).toBe(200);
  });

  test(tc('48-PAI-LIF-03'), async ({ freshPartner, partnerApi }) => {
    await freshPartner.setEnabled(true);
    await freshPartner.generateKey();
    const key = await freshPartner.revealKey();
    await freshPartner.revoke(true);
    expect((await partnerApi.getInventory({ apiKey: key })).status).toBe(401);
  });

  test(tc('49-PAI-LIF-04'), async ({ freshPartner, partnerApi }) => {
    await freshPartner.generateKey();
    const key = await freshPartner.revealKey();
    await freshPartner.setEnabled(true);
    expect((await partnerApi.getInventory({ apiKey: key })).status).toBe(200);
    await freshPartner.setEnabled(false);
    expect((await partnerApi.getInventory({ apiKey: key })).status).toBe(403);
    await freshPartner.setEnabled(true);
    expect((await partnerApi.getInventory({ apiKey: key })).status).toBe(200);
  });

  test(tc('50-PAI-LIF-05'), async ({ freshPartner, partnerApi }) => {
    await freshPartner.setEnabled(true);
    await freshPartner.generateKey();
    const key = await freshPartner.revealKey();
    await freshPartner.remove(true);
    expect((await partnerApi.getInventory({ apiKey: key })).status).toBe(401);
  });

  test(tc('51-PAI-LIF-06'), async ({ freshPartner, partnerApi, merchantUi }) => {
    await freshPartner.setEnabled(true);
    await freshPartner.generateKey();
    const techKey = await freshPartner.revealKey();

    const apiInfo = await merchantUi.openWebInfo();
    await apiInfo.showButton(env.partnerName).click();
    const merchantKey = await apiInfo.keyField(env.partnerName).inputValue();

    expect(merchantKey).toBe(techKey);
    expect((await partnerApi.getInventory({ apiKey: merchantKey })).status).toBe(200);
  });

  test(tc('52-PAI-LIF-07'), async ({ freshPartner, partnerApi, techUi }) => {
    await freshPartner.setEnabled(true);
    await freshPartner.generateKey();
    const key = await freshPartner.revealKey();
    const before = await freshPartner.lastUsed.innerText();

    expect((await partnerApi.getInventory({ apiKey: key })).status).toBe(200);
    await techUi.reload();
    await techUi.apiTab.open();
    const after = await techUi.apiTab.panel(env.partnerName).lastUsed.innerText();
    expect(after).not.toBe(before);
    expect(after).not.toMatch(/never/i);
  });
});

test.describe('Inventory freshness (Q-09, TD-01)', () => {
  const SHARED = process.env.SHARED_PRODUCT_ID ?? '';

  test(tc('53-PAI-FRS-01'), async ({ partnerApi, testData }) => {
    const find = async () => (await partnerApi.getInventory({ apiKey: env.apiKeys.a })).body.products.find((p: any) => p.id === SHARED);
    await testData.setProductQuantity(SHARED, 42);
    // TODO(Q-09): wait for the agreed TTL / invalidation before asserting
    expect((await find()).quantity_on_hand).toBe(42);
  });

  test(tc('54-PAI-FRS-02'), async ({ partnerApi, testData }) => {
    await testData.setProductPrice(SHARED, 1, 9.99);
    const res = await partnerApi.getInventory({ apiKey: env.apiKeys.a });
    const product = res.body.products.find((p: any) => p.id === SHARED);
    expect(product.prices.find((p: any) => p.price_level_id === 1).price).toBe(9.99);
  });

  test(tc('55-PAI-FRS-03'), async ({ testData }) => {
    await testData.scheduleSale(SHARED, 4.99, new Date(), new Date(Date.now() + 60_000));
    // TODO: assert sale price during window, regular price after end (needs sale field decision)
  });

  test(tc('56-PAI-FRS-04'), async ({ partnerApi, testData }) => {
    await testData.setProductQuantity(SHARED, 20);
    await testData.setCommittedQuantity(SHARED, 5);
    const res = await partnerApi.getInventory({ apiKey: env.apiKeys.a });
    const p = res.body.products.find((x: any) => x.id === SHARED);
    expect(p.quantity_available).toBe(p.quantity_on_hand - 5);
  });
});
