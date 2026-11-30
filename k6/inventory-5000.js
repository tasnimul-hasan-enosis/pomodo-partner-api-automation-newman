// @tc 57-PAI-PRF-01, 58-PAI-PRF-02
// Needs API_KEY_5000: key of a store with ~5,000 products (TD-01).
import http from 'k6/http';
import { check } from 'k6';
import { Trend } from 'k6/metrics';
import { INVENTORY_URL, TARGET_MS, params } from './lib/config.js';
import { summaryFor } from './lib/summary.js';

const wireBytes = new Trend('inventory_wire_bytes');
export const options = {
  vus: 1,
  iterations: 5,
  thresholds: {
    'http_req_duration{tc:57-PAI-PRF-01}': [`max<${TARGET_MS}`],
    'checks{tc:57-PAI-PRF-01}': ['rate==1'],
    // Content-Length must be present (count>0) and under 1 MB. If the server streams chunked
    // responses there is no Content-Length: the threshold fails on purpose -> verify size manually.
    'inventory_wire_bytes{tc:58-PAI-PRF-02}': ['count>0', 'max<1048576'],
    'checks{tc:58-PAI-PRF-02}': ['rate==1'],
  },
};

export default function () {
  const res = http.get(INVENTORY_URL, params(__ENV.API_KEY_5000 || __ENV.API_KEY, '57-PAI-PRF-01'));
  check(res, {
    'status is 200': (r) => r.status === 200,
    'has ~5000 products': (r) => r.json('products').length >= 4500,
  }, { tc: '57-PAI-PRF-01' });

  check(res, { 'gzip encoded': (r) => r.headers['Content-Encoding'] === 'gzip' }, { tc: '58-PAI-PRF-02' });
  const len = Number(res.headers['Content-Length']);
  if (len) wireBytes.add(len, { tc: '58-PAI-PRF-02' });
}

export function handleSummary(data) { return summaryFor('inventory-5000', data); }
