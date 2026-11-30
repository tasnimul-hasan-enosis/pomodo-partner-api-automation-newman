// @tc 59-PAI-PRF-03
// 70 requests within ~30 s with ONE key => at most 60 x 200 and at least one 429.
import http from 'k6/http';
import { check } from 'k6';
import { Counter } from 'k6/metrics';
import { INVENTORY_URL, params } from './lib/config.js';
import { summaryFor } from './lib/summary.js';

const TC = '59-PAI-PRF-03';
const ok = new Counter('ok_responses');
const limited = new Counter('rate_limited_responses');

export const options = {
  scenarios: {
    burst: { executor: 'constant-arrival-rate', rate: 70, timeUnit: '30s', duration: '30s', preAllocatedVUs: 20, maxVUs: 40 },
  },
  thresholds: {
    [`ok_responses{tc:${TC}}`]: ['count<=60'],
    [`rate_limited_responses{tc:${TC}}`]: ['count>=1'],
  },
};

export default function () {
  const res = http.get(INVENTORY_URL, params(__ENV.API_KEY, TC));
  if (res.status === 200) ok.add(1, { tc: TC });
  if (res.status === 429) {
    limited.add(1, { tc: TC });
    // Error shape only; exact code/Retry-After wording is pending Q-12
    check(res, { '429 has error body': (r) => !!r.json('error') });
  }
}

export function handleSummary(data) { return summaryFor('rate-limit', data); }
