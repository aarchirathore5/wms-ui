import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

import { defineConfig, devices } from '@playwright/test';

// Local convenience only: load credentials from an uncommitted `.env.e2e` file.
// Variables already set in the environment (e.g. by the evaluator) always win.
if (existsSync('.env.e2e')) {
  for (const [key, value] of Object.entries(parseEnv(readFileSync('.env.e2e', 'utf8')))) {
    process.env[key] ??= value;
  }
}

const baseURL = process.env.UI_BASE_URL || process.env.BASE_URL || 'http://127.0.0.1:5173';

/**
 * The suite runs against an already-running UI and API (no `webServer` block:
 * the evaluator starts both servers). See README "End-to-end tests".
 */
export default defineConfig({
  testDir: './e2e',
  // The suite shares one stateful backend (a 24-slot warehouse): run serially
  // for deterministic results rather than racing tests for free locations.
  fullyParallel: false,
  workers: 1,
  retries: 0, // a flaky test should be visible, not silently retried
  forbidOnly: !!process.env.CI,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: [
    ['list'],
    ['json', { outputFile: process.env.PLAYWRIGHT_JSON_OUTPUT_FILE || 'test-results/results.json' }],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'desktop-chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testIgnore: /mobile\.spec\.ts/,
    },
    {
      name: 'mobile-chromium',
      use: { ...devices['Pixel 7'] }, // Chromium-based device profile
      dependencies: ['setup'],
      testMatch: /mobile\.spec\.ts/,
    },
  ],
});
