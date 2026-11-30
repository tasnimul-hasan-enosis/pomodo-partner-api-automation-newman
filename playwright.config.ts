import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

export default defineConfig({
  testDir: './tests',
  outputDir: 'reports/test-artifacts',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  // Serial on purpose: every UI/E2E test adds/removes the same partner panel for the same location.
  // Raise workers only after dedicated test locations/accounts exist (one per worker).
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/playwright-html', open: 'never' }],
    ['json', { outputFile: 'reports/playwright-results.json' }],
    // Writes one Markdown bug report per failed test (+ screenshot / video / trace)
    ['./src/reporting/bugReportReporter.ts', { outputDir: 'reports/bug-reports/playwright' }],
  ],
  use: {
    baseURL: env.baseUrl,
    // Evidence for bug reports
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  projects: [
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    {
      name: 'chromium', // Chromium only (agreed)
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testIgnore: /.*\.setup\.ts/,
    },
  ],
});
