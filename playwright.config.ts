import { defineConfig } from '@playwright/test';

// Temporary: these tests only exist to compare the Vue 2 and Vue 3 versions during the migration.
// They run against a finished build, so the same tests work for webpack and Vite.
// Set ASF_UI_DIST to test a build in another folder.
export default defineConfig({
  testDir: './e2e',
  outputDir: './e2e/.results',
  // Pictures of the Vue 2 version, made with ASF_UI_DIST=<Vue 2 build> and --update-snapshots
  snapshotPathTemplate: '{testDir}/.vue2/{arg}{ext}',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  workers: 6,
  timeout: 20_000,
  expect: { timeout: 7_000, toHaveScreenshot: { stylePath: './e2e/visual.css', maxDiffPixels: 60 } },
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    channel: 'chrome',
    locale: 'en-US',
    colorScheme: 'light',
    viewport: { width: 1400, height: 900 },
    actionTimeout: 5_000,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'node e2e/server.mjs',
    url: 'http://127.0.0.1:4173/',
    reuseExistingServer: false,
  },
});
