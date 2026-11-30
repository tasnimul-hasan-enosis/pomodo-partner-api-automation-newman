// Shared k6 configuration. Run from the repo root so report paths resolve (use `npm run test:perf`).
export const BASE_URL = (__ENV.API_BASE_URL || 'https://qa.pomodocloud.com').replace(/\/+$/, '');
export const INVENTORY_URL = `${BASE_URL}/api/v1/partners/inventory`;
export const TARGET_MS = 5000; // < 5 s requirement

export function params(apiKey, tc, extraTags) {
  return {
    headers: { 'X-Api-Key': apiKey, 'Accept-Encoding': 'gzip' },
    tags: Object.assign({ tc: tc }, extraTags || {}),
    timeout: '60s',
  };
}

export function keyList() {
  return (__ENV.API_KEYS || '').split(',').map((k) => k.trim()).filter(Boolean);
}
