import { defineConfig, devices } from '@playwright/test';

/**
 * Smoke-only config for the SmartReno contractor portal.
 *
 * The portal is behind auth, so a `setup` project signs in once via the UI
 * (credentials from env vars) and stores the session; every smoke test reuses
 * that storage state instead of logging in again.
 */
export const STORAGE_STATE = 'playwright/.auth/contractor.json';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],

  use: {
    baseURL: process.env.SMARTRENO_BASE_URL ?? 'https://smartreno.io',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    // Portal is a client-rendered SPA; give routes room to hydrate.
    navigationTimeout: 20_000,
  },

  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'smoke',
      testDir: './tests/smoke',
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], storageState: STORAGE_STATE },
    },
  ],
});
