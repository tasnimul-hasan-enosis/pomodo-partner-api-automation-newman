/**
 * Turns Newman (Postman) failures and failed k6 thresholds into Markdown bug reports
 * (request/response evidence instead of screenshots - there is no UI for these layers).
 */
import fs from 'fs';
import path from 'path';
import { BugReportData, slug, writeBugIndex, writeBugReport } from '../src/reporting/bugReportMarkdown';
import { extractTcIds, getTestCase } from '../src/testcases/registry';

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'reports/bug-reports');
const env = { 'Base URL': process.env.API_BASE_URL || process.env.BASE_URL || 'https://qa.pomodocloud.com/', Date: new Date().toISOString(), Commit: process.env.GITHUB_SHA ?? 'local' };

const redact = (v: string): string => (v.length > 8 ? `${v.slice(0, 4)}…(redacted)` : '***');

function urlOf(u: any): string {
  if (typeof u === 'string') return u;
  const query = (u.query ?? []).filter((q: any) => !q.disabled).map((q: any) => `${q.key}=${/key/i.test(q.key) ? '***' : q.value}`).join('&');
  return `${u.protocol ?? 'https'}://${(u.host ?? []).join('.')}/${(u.path ?? []).join('/')}${query ? `?${query}` : ''}`;
}

function base(tcId: string): Omit<BugReportData, 'actual' | 'evidence' | 'environment'> {
  const m = getTestCase(tcId);
  return { tcId, title: m?.title ?? tcId, layer: m?.layer ?? 'API', priority: m?.priority ?? 'P2', requirement: m?.requirement ?? '', role: m?.role, precondition: m?.precondition, steps: m?.steps ?? [] };
}

function newman(): number {
  const file = path.join(ROOT, 'reports/newman-results.json');
  if (!fs.existsSync(file)) return 0;
  fs.rmSync(path.join(OUT, 'newman'), { recursive: true, force: true });
  const run = JSON.parse(fs.readFileSync(file, 'utf8')).run;
  let n = 0;
  for (const ex of run?.executions ?? []) {
    const failures = (ex.assertions ?? []).filter((a: any) => a.error);
    const tcId = extractTcIds(ex.item?.name ?? '')[0];
    if (!failures.length || !tcId) continue;

    const headers = (ex.request?.header ?? []).map((h: any) => `${h.key}: ${/api-?key|authorization/i.test(h.key) ? redact(String(h.value)) : h.value}`).join('\n');
    const rawBody = ex.response?.stream?.data ? Buffer.from(ex.response.stream.data).toString('utf8') : '';
    const respHeaders = (ex.response?.header ?? []).map((h: any) => `${h.key}: ${h.value}`).join('\n');
    writeBugReport(path.join(OUT, 'newman'), `${tcId}-${slug(base(tcId).title)}`, {
      ...base(tcId),
      actual: failures.map((f: any) => `${f.assertion}\n  → ${f.error.message}`).join('\n\n'),
      environment: env,
      evidence: [
        { label: 'Request', content: `${ex.request?.method} ${urlOf(ex.request?.url ?? '')}\n${headers}` },
        { label: `Response (${ex.response?.code} ${ex.response?.status ?? ''})`, content: `${respHeaders}\n\n${rawBody.slice(0, 3000)}${rawBody.length > 3000 ? '\n…(truncated)' : ''}`, lang: 'json' },
      ],
    });
    n++;
  }
  return n;
}

function k6(): number {
  const dir = path.join(ROOT, 'reports/k6');
  if (!fs.existsSync(dir)) return 0;
  fs.rmSync(path.join(OUT, 'k6'), { recursive: true, force: true });
  let n = 0;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    for (const r of data.results ?? []) {
      if (r.passed) continue;
      const tcId = r.tc as string;
      writeBugReport(path.join(OUT, 'k6'), `${tcId}-${slug(base(tcId).title)}`, {
        ...base(tcId),
        actual: r.failures.map((x: any) => `Threshold failed: ${x.metric} → ${x.threshold}`).join('\n'),
        environment: { ...env, Script: data.script },
        evidence: [{ label: 'Measured values', content: JSON.stringify(r.values, null, 2), lang: 'json' }],
      });
      n++;
    }
  }
  return n;
}

const total = newman() + k6();
writeBugIndex(OUT);
console.log(`[bug-reports] ${total} API/performance bug report(s) written to reports/bug-reports`);
