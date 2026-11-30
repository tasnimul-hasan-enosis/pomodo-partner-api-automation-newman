/**
 * Regenerates test-cases/traceability-matrix.md. Test-Cases.md itself is NEVER modified (it stays in the agreed
 * format and is edited by people only). For every case the matrix shows:
 *  - Status      Ready / Blocked (...)           (from blockers.json + test-case-meta.json)
 *  - Automation  Automated if the ID appears in tests/, postman/cases/ or k6/
 *  - Last result merged from Playwright JSON, Newman JSON and k6 summaries (previous value kept when not re-run)
 * It also prints newly unblocked cases, ready-but-not-automated cases and failures.
 */
import fs from 'fs';
import path from 'path';
import { extractTcIds, loadBlockers, loadTestCases, openBlockersFor, TC_DIR } from '../src/testcases/registry';

const ROOT = path.resolve(__dirname, '..');
type Result = 'Passed' | 'Failed' | 'Skipped';
const rank: Record<Result, number> = { Failed: 3, Passed: 2, Skipped: 1 };
const results = new Map<string, { result: Result; at: string }>();

function record(id: string, result: Result, at: string): void {
  const prev = results.get(id);
  if (!prev || rank[result] > rank[prev.result]) results.set(id, { result, at });
}
const readJson = (rel: string): any | undefined => {
  const file = path.join(ROOT, rel);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : undefined;
};
const mtime = (rel: string): string => fs.statSync(path.join(ROOT, rel)).mtime.toISOString().slice(0, 10);

// ---- 1. collect results --------------------------------------------------------------------
const pw = readJson('reports/playwright-results.json');
if (pw) {
  const at = mtime('reports/playwright-results.json');
  const walk = (suite: any): void => {
    (suite.specs ?? []).forEach((spec: any) => {
      const ids = extractTcIds(spec.title);
      (spec.tests ?? []).forEach((t: any) => {
        const r: Result = t.status === 'skipped' ? 'Skipped' : t.status === 'unexpected' ? 'Failed' : 'Passed';
        ids.forEach((id) => record(id, r, at));
      });
    });
    (suite.suites ?? []).forEach(walk);
  };
  (pw.suites ?? []).forEach(walk);
}

const nm = readJson('reports/newman-results.json');
if (nm) {
  const at = mtime('reports/newman-results.json');
  const perId = new Map<string, any[]>();
  for (const ex of nm.run?.executions ?? []) {
    const id = extractTcIds(ex.item?.name ?? '')[0];
    if (id) perId.set(id, [...(perId.get(id) ?? []), ...(ex.assertions ?? [])]);
  }
  perId.forEach((asserts, id) => {
    const real = asserts.filter((a) => !a.skipped);
    record(id, asserts.some((a) => a.error) ? 'Failed' : real.length ? 'Passed' : 'Skipped', at);
  });
}

const k6Dir = path.join(ROOT, 'reports/k6');
if (fs.existsSync(k6Dir)) {
  for (const f of fs.readdirSync(k6Dir).filter((x) => x.endsWith('.json'))) {
    const at = mtime(`reports/k6/${f}`);
    for (const r of readJson(`reports/k6/${f}`).results ?? []) record(r.tc, r.passed ? 'Passed' : 'Failed', at);
  }
}

// ---- 2. which IDs are referenced by automation code -----------------------------------------
const automated = new Set<string>();
const scan = (dir: string): void => {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) scan(p);
    else if (/\.(ts|js)$/.test(e.name)) extractTcIds(fs.readFileSync(p, 'utf8')).forEach((id) => automated.add(id));
  }
};
['tests', 'postman/cases', 'k6'].forEach((d) => scan(path.join(ROOT, d)));

// ---- 3. compare with the previous matrix --------------------------------------------------------
const MATRIX = path.join(TC_DIR, 'traceability-matrix.md');
interface Prev { status: string; lastResult: string; lastRun: string }
const previous = new Map<string, Prev>();
if (fs.existsSync(MATRIX)) {
  for (const line of fs.readFileSync(MATRIX, 'utf8').replace(/\r\n/g, '\n').split('\n')) {
    const c = line.split('|').map((x) => x.trim());
    // | ID | Title | Layer | Prio | Group | Status | Automation | Last result | Last run |
    if (c.length >= 10 && /^\d{2}-/.test(c[1])) previous.set(c[1], { status: c[6], lastResult: c[8], lastRun: c[9] });
  }
}

const cfg = loadBlockers();
const cases = loadTestCases(true);
const newlyUnblocked: string[] = [];
const readyNotAutomated: string[] = [];
const rows = cases.map((tc) => {
  const open = openBlockersFor(tc, cfg);
  const status = open.length ? `Blocked (${open.join(', ')})` : 'Ready';
  const automation = automated.has(tc.id) ? 'Automated' : 'Not automated';
  const prev = previous.get(tc.id);
  const fresh = results.get(tc.id);
  let lastResult = prev?.lastResult || 'Not run';
  let lastRun = prev?.lastRun || '—';
  if (open.length) lastResult = 'Skipped (blocked)';
  else if (fresh) { lastResult = fresh.result; lastRun = fresh.at; }
  else if (/blocked/i.test(lastResult)) lastResult = 'Not run';

  if (prev?.status.startsWith('Blocked') && status === 'Ready') newlyUnblocked.push(tc.id);
  if (status === 'Ready' && automation === 'Not automated') readyNotAutomated.push(tc.id);
  return { tc, status, automation, lastResult, lastRun };
});

// ---- 4. traceability matrix ----------------------------------------------------------------------
const n = (pred: (r: (typeof rows)[number]) => boolean): number => rows.filter(pred).length;
const lines = [
  '# Traceability matrix', '',
  `_Generated by \`npm run sync\` on ${new Date().toISOString()} — do not edit by hand. \`Test-Cases.md\` is never modified by the tooling._`, '',
  '| Metric | Count |', '|---|---|',
  `| Total test cases | ${rows.length} |`,
  `| Ready | ${n((r) => r.status === 'Ready')} |`,
  `| Blocked | ${n((r) => r.status.startsWith('Blocked'))} |`,
  `| Automated | ${n((r) => r.automation === 'Automated')} |`,
  `| Passed / Failed (last run) | ${n((r) => r.lastResult === 'Passed')} / ${n((r) => r.lastResult === 'Failed')} |`,
  '', '| ID | Title | Layer | Prio | Group | Status | Automation | Last result | Last run |', '|---|---|---|---|---|---|---|---|---|',
  ...rows.map((r) => `| ${r.tc.id} | ${r.tc.title} | ${r.tc.layer} | ${r.tc.priority} | ${r.tc.group.replace(/^Group \d+ - /, '')} | ${r.status} | ${r.automation} | ${r.lastResult} | ${r.lastRun} |`), '',
];
fs.writeFileSync(MATRIX, lines.join('\n'));

// ---- 5. console summary ----------------------------------------------------------------------------
console.log(`[sync] ${rows.length} test cases | ready ${n((r) => r.status === 'Ready')} | blocked ${n((r) => r.status.startsWith('Blocked'))} | automated ${n((r) => r.automation === 'Automated')}`);
if (newlyUnblocked.length) console.log(`[sync] NEWLY UNBLOCKED (review & run): ${newlyUnblocked.join(', ')}`);
if (readyNotAutomated.length) console.log(`[sync] READY BUT NOT AUTOMATED (generate specs): ${readyNotAutomated.join(', ')}`);
const failed = rows.filter((r) => r.lastResult === 'Failed').map((r) => r.tc.id);
if (failed.length) console.log(`[sync] FAILED in last run (see reports/bug-reports/INDEX.md): ${failed.join(', ')}`);
