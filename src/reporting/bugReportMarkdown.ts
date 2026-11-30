import fs from 'fs';
import path from 'path';

export interface BugAttachments {
  screenshots: string[];
  videos: string[];
  traces: string[];
  files: { label: string; path: string }[];
}

export interface BugReportData {
  tcId: string;
  title: string;
  layer: string;
  priority: string;
  requirement: string;
  role?: string;
  precondition?: string;
  steps: { step: string; expected: string }[];
  actual: string;
  executedSteps?: string[];
  environment: Record<string, string>;
  /** Paths relative to the folder containing bug-report.md */
  attachments?: Partial<BugAttachments>;
  evidence?: { label: string; content: string; lang?: string }[];
}

export const stripAnsi = (s: string): string => s.replace(/\u001b\[[0-9;]*m/g, '');
export const slug = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);

export function severityFromPriority(priority: string): string {
  return ({ P1: 'Critical', P2: 'Major', P3: 'Minor' } as Record<string, string>)[priority] ?? 'Major';
}

export function renderBugReport(d: BugReportData): string {
  const a = d.attachments ?? {};
  const stepRows = d.steps.length
    ? ['| # | Steps | Expected result |', '|---|---|---|', ...d.steps.map((s, i) => `| ${i + 1} | ${s.step.replace(/\|/g, '\\|')} | ${s.expected.replace(/\|/g, '\\|')} |`)]
    : ['_See test case._'];
  const out: string[] = [];

  out.push(`# [BUG] ${d.tcId} — ${d.title}`, '');
  out.push('| Field | Value |', '|---|---|');
  out.push(`| Test case | ${d.tcId} |`, `| Layer | ${d.layer} |`);
  out.push(`| Severity (from priority ${d.priority}) | ${severityFromPriority(d.priority)} |`);
  out.push(`| Requirement | ${d.requirement || '—'} |`);
  if (d.role) out.push(`| Role | ${d.role} |`);
  if (d.precondition) out.push(`| Precondition | ${d.precondition} |`);
  out.push('');

  out.push('## Steps to reproduce (with expected result per step)', ...stepRows, '');
  out.push('## Actual result', '```text', stripAnsi(d.actual).slice(0, 4000), '```', '');

  if (d.executedSteps?.length) out.push('## Automation steps executed', ...d.executedSteps.map((s) => `- ${s}`), '');

  for (const e of d.evidence ?? []) {
    out.push(`## ${e.label}`, '```' + (e.lang ?? ''), e.content, '```', '');
  }

  const hasAttachments = a.screenshots?.length || a.videos?.length || a.traces?.length || a.files?.length;
  if (hasAttachments) {
    out.push('## Attachments');
    a.screenshots?.forEach((p, i) => out.push('', `**Screenshot ${i + 1}**`, '', `![Screenshot ${i + 1}](${p})`));
    a.videos?.forEach((p, i) =>
      out.push('', `**Video ${i + 1}** — [${path.basename(p)}](${p})`, '', `<video src="${p}" controls width="720"></video>`));
    a.traces?.forEach((p) => out.push('', `**Playwright trace** — [${path.basename(p)}](${p})  `, `Open with: \`npx playwright show-trace ${p}\``));
    a.files?.forEach((f) => out.push('', `**${f.label}** — [${path.basename(f.path)}](${f.path})`));
    out.push('');
  }

  out.push('## Environment', ...Object.entries(d.environment).map(([k, v]) => `- **${k}:** ${v}`), '');
  out.push('## Jira-ready fields',
    `- **Summary:** ${d.tcId} ${d.title}`,
    `- **Priority:** ${severityFromPriority(d.priority)}`,
    `- **Labels:** automation, ${d.layer.toLowerCase()}, partner-api`,
    '- **Attach:** every file in the `attachments/` folder next to this report', '');
  return out.join('\n');
}

/** Writes <root>/<folderName>/bug-report.md and returns the folder path. */
export function writeBugReport(root: string, folderName: string, data: BugReportData): string {
  const dir = path.join(root, folderName);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'bug-report.md'), renderBugReport(data));
  return dir;
}

/** Rebuilds reports/bug-reports/INDEX.md from every <tool>/<bug>/bug-report.md. */
export function writeBugIndex(root: string): void {
  if (!fs.existsSync(root)) return;
  const rows: string[] = [];
  for (const tool of fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    for (const bug of fs.readdirSync(path.join(root, tool.name), { withFileTypes: true }).filter((d) => d.isDirectory())) {
      const file = path.join(root, tool.name, bug.name, 'bug-report.md');
      if (!fs.existsSync(file)) continue;
      const title = fs.readFileSync(file, 'utf8').split('\n')[0].replace(/^# /, '');
      rows.push(`| ${tool.name} | [${title}](./${tool.name}/${bug.name}/bug-report.md) |`);
    }
  }
  const body = rows.length ? ['| Tool | Bug |', '|---|---|', ...rows] : ['_No failures in the last run._'];
  fs.writeFileSync(path.join(root, 'INDEX.md'), ['# Bug report index', '', `Generated ${new Date().toISOString()}`, '', ...body, ''].join('\n'));
}
