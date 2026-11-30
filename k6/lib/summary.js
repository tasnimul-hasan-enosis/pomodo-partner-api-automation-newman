import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.2/index.js';

/**
 * Converts k6 threshold results of tagged sub-metrics (e.g. http_req_duration{tc:57-PAI-PRF-01})
 * into per-test-case results at reports/k6/<script>.json (read by sync + bug-report scripts).
 */
export function summaryFor(script, data) {
  const byTc = {};
  Object.keys(data.metrics).forEach((name) => {
    const m = name.match(/\{tc:(\d{2}-[A-Z0-9]+-[A-Z0-9]+-\d{2})\}/);
    const metric = data.metrics[name];
    if (!m || !metric.thresholds) return;
    const tc = m[1];
    byTc[tc] = byTc[tc] || { tc: tc, passed: true, failures: [], values: {} };
    byTc[tc].values[name] = metric.values;
    Object.keys(metric.thresholds).forEach((expr) => {
      const t = metric.thresholds[expr];
      const ok = typeof t === 'boolean' ? !t : t.ok; // very old k6 versions use `true` = failed
      if (!ok) {
        byTc[tc].passed = false;
        byTc[tc].failures.push({ metric: name, threshold: expr });
      }
    });
  });
  const out = { script: script, finishedAt: new Date().toISOString(), results: Object.values(byTc) };
  const files = { stdout: textSummary(data, { indent: ' ', enableColors: true }) };
  files['reports/k6/' + script + '.json'] = JSON.stringify(out, null, 2);
  return files;
}
