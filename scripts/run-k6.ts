/**
 * Runs every k6 script that still has at least one unblocked test case.
 * Scripts declare their cases in a header comment:  // @tc 57-PAI-PRF-01, 58-PAI-PRF-02
 * Needs the k6 binary (https://grafana.com/docs/k6/latest/set-up/install-k6/).
 */
import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import '../src/config/env';
import { extractTcIds, getTestCase, openBlockersFor } from '../src/testcases/registry';

const ROOT = path.resolve(__dirname, '..');
const K6_DIR = path.join(ROOT, 'k6');
fs.mkdirSync(path.join(ROOT, 'reports/k6'), { recursive: true });
for (const f of fs.readdirSync(path.join(ROOT, 'reports/k6'))) fs.rmSync(path.join(ROOT, 'reports/k6', f));

const only = process.argv[2]; // optional: script name filter, e.g. smoke
const scripts = fs.readdirSync(K6_DIR).filter((f) => f.endsWith('.js') && (!only || f.includes(only)));

const hasK6 = spawnSync('k6', ['version'], { shell: process.platform === 'win32' }).status === 0;
let failed = false;
let ran = 0;

for (const script of scripts) {
  const header = fs.readFileSync(path.join(K6_DIR, script), 'utf8').split('\n').find((l) => l.startsWith('// @tc')) ?? '';
  const ids = extractTcIds(header);
  const runnable = ids.filter((id) => openBlockersFor(getTestCase(id)!).length === 0);
  if (!runnable.length) {
    console.log(`[k6] skip ${script} (all of ${ids.join(', ')} are blocked)`);
    continue;
  }
  if (!hasK6) {
    console.error('[k6] k6 binary not found. Install it: https://grafana.com/docs/k6/latest/set-up/install-k6/');
    process.exit(1);
  }
  const e = process.env;
  const args = ['run', `k6/${script}`,
    ...Object.entries({
      API_BASE_URL: (e.API_BASE_URL || e.BASE_URL || 'https://qa.pomodocloud.com').replace(/\/+$/, ''),
      API_KEY: e.API_KEY_A, API_KEYS: e.API_KEYS, API_KEY_5000: e.API_KEY_5000,
      STORES: e.STORES, SPREAD_SECONDS: e.SPREAD_SECONDS, TC: e.TC,
    }).filter(([, v]) => v).flatMap(([k, v]) => ['-e', `${k}=${v}`])];
  console.log(`[k6] running ${script} (${runnable.join(', ')})`);
  ran++;
  if (spawnSync('k6', args, { stdio: 'inherit', cwd: ROOT, shell: process.platform === 'win32' }).status !== 0) failed = true;
}
console.log(`[k6] done: ${ran} script(s) executed`);
process.exit(failed ? 1 : 0);
