/** Runs API -> UI/E2E -> performance -> bug reports -> sync. Continues on failure, exits non-zero at the end. */
import { spawnSync } from 'child_process';
import path from 'path';

const ROOT = path.resolve(__dirname, '..');
const steps: [string, string[]][] = [
  ['API (Newman)', ['run', 'test:api']],
  ['UI + E2E (Playwright)', ['run', 'test:ui']],
  ['Performance (k6)', ['run', 'test:perf']],
  ['API/perf bug reports', ['run', 'bugs:api']],
  ['Sync test cases', ['run', 'sync']],
];

let failed = 0;
for (const [name, args] of steps) {
  console.log(`\n========== ${name} ==========`);
  const r = spawnSync('npm', args, { stdio: 'inherit', cwd: ROOT, shell: process.platform === 'win32' });
  if (r.status !== 0) { failed++; console.error(`>> ${name} reported failures`); }
}
process.exit(failed ? 1 : 0);
