export interface ApiCase {
  /** Must exist in /test-cases. Title comes from the Markdown. */
  id: string;
  request: {
    method?: string;
    /** environment variable holding the API key; null/undefined => no X-Api-Key header */
    keyVar?: string | null;
    /** path override (default: inventory endpoint) */
    path?: string;
    query?: Record<string, string>;
    headers?: Record<string, string>;
    /** base URL variable (default {{baseUrl}}) */
    baseUrlVar?: string;
  };
  /** Pre-request script lines */
  pre?: string[];
  /** Test script lines (Postman `pm.*` API) */
  tests: string[];
}

/** Skip a test gracefully when optional test-data is not configured. */
export const needEnv = (v: string): string =>
  `const _v = pm.environment.get("${v}"); if (!_v) { pm.test.skip("needs env var ${v}"); return; }`;
