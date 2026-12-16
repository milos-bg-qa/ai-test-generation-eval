import { defineConfig, devices } from '@playwright/test';

// Which build to test comes from APP_VARIANT ("good" or a bug-* variant).
// scripts/eval.mjs sets it once per run; on its own, `npx playwright test` uses the good build.
const PORT = Number(process.env.PORT ?? 4321);
const APP_VARIANT = process.env.APP_VARIANT ?? 'good';

export default defineConfig({
  testDir: '.',
  testMatch: ['reference/**/*.spec.ts', 'submissions/**/*.spec.ts', 'tasks/**/*.spec.ts'],
  fullyParallel: true,
  retries: 0,
  timeout: 15_000,
  expect: { timeout: 3_000 },
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // Optional: point at a locally installed Chrome instead of Playwright's bundled Chromium.
        launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
      },
    },
  ],
  webServer: {
    command: 'node scripts/serve.mjs',
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: false,
    env: { APP_VARIANT, PORT: String(PORT) },
  },
});
