import { defineConfig } from '@playwright/test';
import { site } from './site.config';

/**
 * Gate: smoke test and accessibility scan, against the built site in dist/.
 *
 * It drives the Chrome that is already installed (channel "chrome"), so no
 * browser is downloaded. GitHub's runners ship Chrome too.
 */

// Not 4321, so a dev server can stay up while the tests run.
const port = 4329;
const url = `http://localhost:${port}${site.base}`;

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: url,
    channel: 'chrome',
  },
  webServer: {
    command: `node scripts/serve.mjs --port ${port}`,
    url,
    reuseExistingServer: false,
  },
});
