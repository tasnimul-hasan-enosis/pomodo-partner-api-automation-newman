// @tc 60-PAI-PRF-04, 61-PAI-PRF-05
// Simulates N stores (one API key each) pulling inventory.
//   STORES=50 (default)   number of virtual stores; needs >= STORES keys in API_KEYS (keys are reused if fewer)
//   SPREAD_SECONDS=0      0 = everybody at once (worst case); >0 = random start inside that window
//   TC=60-PAI-PRF-04        use 61-PAI-PRF-05 for the 10/50/100 scaling runs
import http from 'k6/http';
import { check, sleep } from 'k6';
import { INVENTORY_URL, TARGET_MS, keyList, params } from './lib/config.js';
import { summaryFor } from './lib/summary.js';

const STORES = Number(__ENV.STORES || 50);
const SPREAD = Number(__ENV.SPREAD_SECONDS || 0);
const TC = __ENV.TC || '60-PAI-PRF-04';
const keys = keyList();

export const options = {
  scenarios: {
    stores: { executor: 'per-vu-iterations', vus: STORES, iterations: 1, maxDuration: '10m' },
  },
  thresholds: {
    [`http_req_failed{tc:${TC}}`]: ['rate<0.01'],
    [`http_req_duration{tc:${TC}}`]: [`p(95)<${TARGET_MS}`],
  },
};

export function setup() {
  if (!keys.length) throw new Error('API_KEYS is empty: provide at least one key (comma separated).');
}

export default function () {
  if (SPREAD > 0) sleep(Math.random() * SPREAD);
  const key = keys[(__VU - 1) % keys.length];
  const res = http.get(INVENTORY_URL, params(key, TC, { stores: String(STORES) }));
  check(res, { 'status is 200': (r) => r.status === 200 });
}

export function handleSummary(data) { return summaryFor(`load-stores-${STORES}`, data); }
