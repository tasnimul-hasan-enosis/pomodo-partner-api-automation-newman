import { getTestCase } from './registry';

/**
 * Builds the Playwright test title from the Markdown test case: "[01-PAI-TAB-01] <title>".
 * Fails fast at collection time if a spec references an ID that is not in /test-cases,
 * so code and test-case documents can never drift apart.
 */
export function tc(id: string): string {
  const found = getTestCase(id);
  if (!found) throw new Error(`Unknown test case ${id}. Add it to /test-cases before automating it.`);
  return `[${id}] ${found.title}`;
}
