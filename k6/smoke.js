// @tc 62-PAI-PRF-06
import http from 'k6/http';
import { check, sleep } from 'k6';
import { INVENTORY_URL, TARGET_MS, params } from './lib/config.js';
import { summaryFor } from './lib/summary.js';

const TC = '62-PAI-PRF-06';
export const options = {
  vus: 1,
  iterations: 5,
  thresholds: {
    [`http_req_failed{tc:${TC}}`]: ['rate<0.01'],
    [`http_req_duration{tc:${TC}}`]: [`p(95)<${TARGET_MS}`],
  },
};

export default function () {
  const res = http.get(INVENTORY_URL, params(__ENV.API_KEY, TC));
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(1);
}

export function handleSummary(data) { return summaryFor('smoke', data); }
