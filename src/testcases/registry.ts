import fs from 'fs';
import path from 'path';

/**
 * Test-case registry. Parses test-cases/Test-Cases.md (the agreed format, the single source of truth):
 *   ### NN-AREA-SUB-NN - Title
 *   | Field | Value |  (Role, Environment, Precondition)
 *   | # | Steps | Expected result |
 * and merges machine metadata (layer, priority, requirement, blockedBy) from test-case-meta.json,
 * so the Markdown can stay exactly in the agreed format.
 */
export const TC_DIR = path.resolve(__dirname, '../../test-cases');
export const TC_FILE = path.join(TC_DIR, 'Test-Cases.md');
export const META_FILE = path.join(TC_DIR, 'test-case-meta.json');
export const BLOCKERS_FILE = path.join(TC_DIR, 'blockers.json');

/** e.g. 16-PAI-RSP-01  (global serial - area - feature - counter) */
export const TC_ID_RE = /\b\d{2}-[A-Z][A-Z0-9]*-[A-Z][A-Z0-9]*-\d{2}\b/g;
const HEADER_RE = /^### (\d{2}-[A-Z][A-Z0-9]*-[A-Z][A-Z0-9]*-\d{2}) - (.+)$/;

export interface Blocker {
  type: 'feature' | 'query' | 'test-data';
  status: 'open' | 'resolved';
  description: string;
}
export interface BlockerConfig {
  layerFeature: Record<string, string[]>;
  blockers: Record<string, Blocker>;
}
export interface Step {
  step: string;
  expected: string;
}
export interface CaseMeta {
  legacyId?: string;
  layer: string;
  priority: string;
  requirement: string;
  blockedBy: string[];
}
export interface TestCase extends CaseMeta {
  id: string;
  title: string;
  group: string;
  role: string;
  environment: string;
  precondition: string;
  steps: Step[];
}

export function loadBlockers(): BlockerConfig {
  return JSON.parse(fs.readFileSync(BLOCKERS_FILE, 'utf8')) as BlockerConfig;
}

const readMd = (): string => fs.readFileSync(TC_FILE, 'utf8').replace(/\r\n/g, '\n');

/** Splits "| a | b | c |" into trimmed cells (escaped pipes are kept). */
function cells(line: string): string[] {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
}

/** Returns the table blocks (header + separator + rows) found in a chunk of lines. */
function tables(lines: string[]): string[][][] {
  const out: string[][][] = [];
  let cur: string[][] | undefined;
  for (const l of lines) {
    if (l.startsWith('|')) {
      (cur ??= []).push(cells(l));
    } else if (cur) {
      out.push(cur.filter((_, i) => i !== 1)); // drop the --- separator row
      cur = undefined;
    }
  }
  if (cur) out.push(cur.filter((_, i) => i !== 1));
  return out;
}

export function parseMarkdown(md: string = readMd()): Omit<TestCase, keyof CaseMeta>[] {
  const result: Omit<TestCase, keyof CaseMeta>[] = [];
  let group = '';
  const chunks = md.split(/^(?=### )/m);
  for (const chunk of chunks) {
    const lines = chunk.split('\n');
    const header = lines[0].match(HEADER_RE);
    if (!header) {
      if (lines[0].startsWith('### ')) throw new Error(`Malformed test case heading: "${lines[0]}" (expected "### NN-AREA-SUB-NN - Title")`);
      group = lastGroup(lines) || group;
      continue;
    }
    // table blocks that belong to this case: everything before the next "## " heading
    const end = lines.findIndex((l, i) => i > 0 && l.startsWith('## '));
    const body = lines.slice(1, end === -1 ? undefined : end);
    const [fieldTable, stepTable] = tables(body);
    if (!fieldTable || !stepTable) throw new Error(`${header[1]}: expected a Field/Value table followed by a Steps table`);
    const field = (name: string): string => fieldTable.find((r) => r[0] === name)?.[1] ?? '';
    const steps: Step[] = stepTable.slice(1).map((r) => ({ step: r[1] ?? '', expected: r[2] ?? '' }));
    result.push({
      id: header[1], title: header[2].trim(), group,
      role: field('Role'), environment: field('Environment'), precondition: field('Precondition'), steps,
    });
    group = lastGroup(lines) || group;
  }
  return result;
}
const lastGroup = (lines: string[]): string =>
  [...lines].reverse().find((l) => /^## Group /.test(l))?.replace(/^## /, '') ?? '';

let cache: TestCase[] | undefined;
export function loadTestCases(fresh = false): TestCase[] {
  if (cache && !fresh) return cache;
  const meta = (JSON.parse(fs.readFileSync(META_FILE, 'utf8')) as { cases: Record<string, CaseMeta> }).cases;
  const parsed = parseMarkdown();

  const seen = new Set<string>();
  for (const c of parsed) {
    if (seen.has(c.id)) throw new Error(`Duplicate test case id ${c.id} in Test-Cases.md`);
    seen.add(c.id);
  }
  const missing = parsed.filter((c) => !meta[c.id]).map((c) => c.id);
  const orphan = Object.keys(meta).filter((id) => !seen.has(id));
  if (missing.length || orphan.length) {
    throw new Error(
      [missing.length && `Cases without an entry in test-case-meta.json: ${missing.join(', ')}`,
       orphan.length && `Entries in test-case-meta.json without a case in Test-Cases.md: ${orphan.join(', ')}`]
        .filter(Boolean).join('\n'));
  }
  cache = parsed.map((c) => ({ ...c, ...meta[c.id] }));
  return cache;
}

export function getTestCase(id: string): TestCase | undefined {
  return loadTestCases().find((t) => t.id === id);
}

export function extractTcIds(text: string): string[] {
  return Array.from(new Set(text.match(TC_ID_RE) ?? []));
}

/** Blockers that are still open for this test case (its own + the feature flag of its layer). */
export function openBlockersFor(tc: TestCase, cfg: BlockerConfig = loadBlockers()): string[] {
  const all = [...(cfg.layerFeature[tc.layer] ?? []), ...tc.blockedBy];
  return Array.from(new Set(all)).filter((id) => (cfg.blockers[id]?.status ?? 'open') === 'open');
}
