/** Builds the collection, then runs the "Active" folder with Newman using secrets from .env. */
import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import '../src/config/env'; // loads .env
import { buildCollection, COLLECTION_FILE } from './build-postman-collection';

const ROOT = path.resolve(__dirname, '..');
const RESULTS = path.join(ROOT, 'reports/newman-results.json');
fs.mkdirSync(path.dirname(RESULTS), { recursive: true });

const { active, blocked } = buildCollection();
console.log(`[newman] ${active} active case(s), ${blocked} blocked`);
if (active === 0) {
  fs.writeFileSync(RESULTS, JSON.stringify({ run: { executions: [] } }));
  console.log('[newman] nothing to run (all API cases are blocked - see test-cases/blockers.json)');
  process.exit(0);
}

const map: Record<string, string | undefined> = {
  baseUrl: (process.env.API_BASE_URL || process.env.BASE_URL || 'https://qa.pomodocloud.com').replace(/\/+$/, ''),
  apiKeyA: process.env.API_KEY_A,
  apiKeyB: process.env.API_KEY_B,
  apiKeyRevoked: process.env.API_KEY_REVOKED,
  apiKeyPartnerDisabled: process.env.API_KEY_PARTNER_DISABLED,
  apiKeyEndpointDisabled: process.env.API_KEY_ENDPOINT_DISABLED,
  apiKeyPartnerGloballyDisabled: process.env.API_KEY_PARTNER_GLOBALLY_DISABLED,
  noTaxProductId: process.env.NO_TAX_PRODUCT_ID,
  inactiveProductId: process.env.INACTIVE_PRODUCT_ID,
  nonPositiveQtyProductId: process.env.NON_POSITIVE_QTY_PRODUCT_ID,
  sharedProductId: process.env.SHARED_PRODUCT_ID,
  expectedPriceLevelIds: process.env.EXPECTED_PRICE_LEVEL_IDS,
  retailerBOnlyProductId: process.env.RETAILER_B_ONLY_PRODUCT_ID,
};

const args = [
  'newman', 'run', COLLECTION_FILE,
  '-e', path.join(ROOT, 'postman/environments/qa.postman_environment.json'),
  '--folder', 'Active',
  '-r', 'cli,json', '--reporter-json-export', RESULTS,
  ...Object.entries(map).filter(([, v]) => v).flatMap(([k, v]) => ['--env-var', `${k}=${v}`]),
];
const res = spawnSync('npx', args, { stdio: 'inherit', cwd: ROOT, shell: process.platform === 'win32' });
process.exit(res.status ?? 1);
