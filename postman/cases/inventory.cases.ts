import { errorSchema, inventoryResponseSchema } from '../../src/api/inventory.schema';
import { ApiCase } from './types';

const S = JSON.stringify(inventoryResponseSchema);
const E = JSON.stringify(errorSchema);
const status = (code: number): string => `pm.test("HTTP ${code}", () => pm.response.to.have.status(${code}));`;
const products = 'const products = pm.response.json().products;';
const byId = (v: string): string => `const p = pm.response.json().products.find(x => x.id === pm.environment.get("${v}"));`;
const skipUnless = (v: string): string => `if (!pm.environment.get("${v}")) { pm.test.skip("needs env var ${v}"); return; }`;
const wrap = (name: string, body: string[]): string =>
  `pm.test("${name}", () => {\n  ${body.join('\n  ')}\n});`;

export const cases: ApiCase[] = [
  { id: '16-PAI-RSP-01', request: { keyVar: 'apiKeyA' }, tests: [
    status(200),
    'pm.test("JSON content type", () => pm.expect(pm.response.headers.get("Content-Type")).to.match(/application\\/json/));',
    wrap('wrapper shape', ['const b = pm.response.json();', 'pm.expect(b.count).to.be.a("number");', 'pm.expect(b.products).to.be.an("array");', 'pm.expect(b).to.not.have.property("location_id");']),
  ]},
  { id: '17-PAI-RSP-02', request: { keyVar: 'apiKeyA' }, tests: [
    wrap('count equals products.length', ['const b = pm.response.json();', 'pm.expect(b.count).to.eql(b.products.length);']),
  ]},
  { id: '19-PAI-FLD-01', request: { keyVar: 'apiKeyA' }, tests: [
    status(200),
    `pm.test("matches schema", () => pm.response.to.have.jsonSchema(${S}));`,
  ]},
  { id: '20-PAI-FLD-02', request: { keyVar: 'apiKeyA' }, tests: [
    wrap('id and item_code are strings', [products, 'products.forEach(p => { pm.expect(p.id, "id").to.be.a("string"); pm.expect(p.item_code, "item_code").to.be.a("string"); });']),
  ]},
  { id: '24-PAI-TAX-01', request: { keyVar: 'apiKeyA' }, tests: [
    wrap('percentage taxes are fractions', [products, 'products.forEach(p => p.taxes.forEach(t => { pm.expect(["percentage","flat"]).to.include(t.type); if (t.type === "percentage") pm.expect(t.amount, `tax ${t.id}`).to.be.within(0, 1); }));']),
  ]},
  { id: '25-PAI-TAX-02', request: { keyVar: 'apiKeyA' }, tests: [
    wrap('no tax group => taxes []', [skipUnless('noTaxProductId'), byId('noTaxProductId'), 'pm.expect(p, "product found").to.exist;', 'pm.expect(p.taxes).to.eql([]);']),
  ]},
  { id: '26-PAI-TAX-03', request: { keyVar: 'apiKeyA' }, tests: [
    wrap('flat tax unit (pending Q-16)', [products, 'const flat = products.flatMap(p => p.taxes).filter(t => t.type === "flat");', 'flat.forEach(t => pm.expect(t.amount).to.be.a("number"));', '// TODO(Q-16): assert the agreed unit (dollars vs cents)']),
  ]},
  { id: '27-PAI-PRC-01', request: { keyVar: 'apiKeyA' }, tests: [
    wrap('prices structure', [products, 'products.forEach(p => { const ids = p.prices.map(x => x.price_level_id); pm.expect(new Set(ids).size, `levels of ${p.id}`).to.eql(ids.length); p.prices.forEach(x => pm.expect(x.price).to.be.a("number")); });']),
  ]},
  { id: '28-PAI-PRC-02', request: { keyVar: 'apiKeyA' }, tests: [
    wrap('all price levels returned', [skipUnless('sharedProductId'), skipUnless('expectedPriceLevelIds'), byId('sharedProductId'), 'const expected = pm.environment.get("expectedPriceLevelIds").split(",").map(Number).sort();', 'pm.expect(p.prices.map(x => x.price_level_id).sort()).to.eql(expected);']),
  ]},
  { id: '21-PAI-FLD-03', request: { keyVar: 'apiKeyA' }, tests: [
    wrap('cost present on every product', [products, 'products.forEach(p => pm.expect(p.cost, `cost of ${p.id}`).to.be.a("number"));']),
  ]},
  { id: '29-PAI-INV-01', request: { keyVar: 'apiKeyA' }, tests: [
    wrap('inactive product returned', [skipUnless('inactiveProductId'), byId('inactiveProductId'), 'pm.expect(p, "product found").to.exist;', 'pm.expect(p.active).to.eql(false);']),
  ]},
  { id: '30-PAI-INV-02', request: { keyVar: 'apiKeyA' }, tests: [
    wrap('non-positive quantity returned as-is', [skipUnless('nonPositiveQtyProductId'), byId('nonPositiveQtyProductId'), 'pm.expect(p, "product found").to.exist;', 'pm.expect(p.quantity_on_hand).to.be.at.most(0);']),
  ]},
  { id: '22-PAI-FLD-04', request: { keyVar: 'apiKeyA' }, tests: [
    wrap('ISO-8601 timestamps', [products, 'const iso = /^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(\\.\\d+)?(Z|[+-]\\d{2}:\\d{2})$/;', 'products.forEach(p => { pm.expect(p.created_at).to.match(iso); pm.expect(p.updated_at).to.match(iso); });']),
  ]},
  { id: '23-PAI-FLD-05', request: { keyVar: 'apiKeyA' },
    pre: [
      'pm.sendRequest({ url: pm.variables.replaceIn("{{baseUrl}}/api/v1/partners/inventory"), method: "GET", header: { "X-Api-Key": pm.environment.get("apiKeyA") } },',
      '  (err, res) => { if (!err) pm.variables.set("firstPullIds", JSON.stringify(res.json().products.map(p => p.id))); });',
    ],
    tests: [
      wrap('ids stable across pulls', ['const first = JSON.parse(pm.variables.get("firstPullIds") || "[]");', 'const now = new Set(pm.response.json().products.map(p => p.id));', 'pm.expect(first.length, "first pull captured").to.be.above(0);', 'first.forEach(id => pm.expect(now.has(id), `id ${id}`).to.eql(true));']),
    ]},
  { id: '18-PAI-RSP-03', request: { keyVar: 'apiKeyA', headers: { 'Accept-Encoding': 'gzip' } }, tests: [
    'pm.test("gzip encoded", () => pm.response.to.have.header("Content-Encoding", "gzip"));',
  ]},
  { id: '39-PAI-SEC-01', request: { keyVar: 'apiKeyA' }, tests: [
    wrap('no sensitive property names', [products, 'const bad = /customer|payment|card|employee|e-?mail|phone|password/i;', 'products.forEach(p => { [p, ...p.taxes, ...p.prices].forEach(o => Object.keys(o).forEach(k => pm.expect(k, `property ${k}`).to.not.match(bad))); });']),
  ]},
  { id: '31-PAI-AUT-01', request: { keyVar: null }, tests: [status(401)] },
  { id: '32-PAI-AUT-02', request: { keyVar: null, headers: { 'X-Api-Key': 'invalid-key-0000000000' } }, tests: [status(401)] },
  { id: '33-PAI-AUT-03', request: { keyVar: 'apiKeyRevoked' }, tests: [status(401)] },
  { id: '41-PAI-ERR-01', request: { keyVar: null }, tests: [
    status(401),
    `pm.test("error shape", () => pm.response.to.have.jsonSchema(${E}));`,
  ]},
  { id: '34-PAI-AUT-04', request: { keyVar: null, query: { api_key: '{{apiKeyA}}' } }, tests: [status(401)] },
  { id: '35-PAI-ACC-01', request: { keyVar: 'apiKeyPartnerDisabled' }, tests: [
    status(403), `pm.test("error shape", () => pm.response.to.have.jsonSchema(${E}));`,
    '// TODO(Q-15): assert exact error.code',
  ]},
  { id: '36-PAI-ACC-02', request: { keyVar: 'apiKeyEndpointDisabled' }, tests: [status(403)] },
  { id: '37-PAI-ACC-03', request: { keyVar: 'apiKeyPartnerGloballyDisabled' }, tests: [status(403)] },
  { id: '38-PAI-ACC-04', request: { keyVar: 'apiKeyPartnerDisabled' }, tests: [
    status(403),
    wrap('message does not reveal partner name', ['pm.expect(pm.response.json().error.message).to.not.match(/city ?hive/i);', '// TODO(Q-15): assert the agreed wording']),
  ]},
  { id: '40-PAI-SEC-02', request: { keyVar: 'apiKeyA' }, tests: [
    wrap("retailer B's product is absent", [skipUnless('retailerBOnlyProductId'), 'const ids = pm.response.json().products.map(p => p.id);', 'pm.expect(ids).to.not.include(pm.environment.get("retailerBOnlyProductId"));']),
  ]},
  { id: '42-PAI-ERR-02', request: { keyVar: 'apiKeyA', baseUrlVar: 'httpBaseUrl' },
    pre: ['pm.variables.set("httpBaseUrl", pm.variables.replaceIn("{{baseUrl}}").replace(/^https:/, "http:"));'],
    tests: [
      wrap('not served over plain HTTP', ['pm.expect(pm.response.code).to.not.eql(200);', '// TODO(Q-12): assert redirect (301/308) or explicit rejection']),
    ]},
  { id: '43-PAI-ERR-03', request: { method: 'POST', keyVar: 'apiKeyA' }, tests: [status(405)] },
  { id: '44-PAI-ERR-04', request: { keyVar: 'apiKeyA', path: '/api/v1/partners/unknown' }, tests: [status(404)] },
  { id: '45-PAI-ERR-05', request: { keyVar: 'apiKeyA', query: { page: 'abc' } }, tests: [
    status(400), `pm.test("error shape", () => pm.response.to.have.jsonSchema(${E}));`,
  ]},
];
