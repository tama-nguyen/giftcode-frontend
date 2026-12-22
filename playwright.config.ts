import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests run against a RUNNING stack (api + worker + web + Postgres), see docs/README.md.
 *   E2E_BASE_URL (default http://localhost:3000), E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD.
 * Browsers: `pnpm exec playwright install chromium`, or set E2E_CHROME_PATH to an installed Chrome.
 */
const executablePath = process.env.E2E_CHROME_PATH;
const launchOptions = executablePath ? { executablePath, args: ['--no-sandbox'] } : {};
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  // removes the e2e-prefixed games and codes the specs created
  globalTeardown: './e2e/global-teardown.ts',
  use: { baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3000', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], launchOptions } },
    { name: 'mobile', use: { ...devices['Pixel 7'], launchOptions }, testMatch: /public\.spec\.ts/ },
  ],
});
