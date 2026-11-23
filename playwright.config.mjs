// Automated browser checks for the console (run: npm test).
// Chrome and Edge use the browsers installed on this computer; Firefox and
// WebKit (the engine inside Safari) use Playwright's test builds.
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: /.*\.spec\.mjs/,
  outputDir: 'test-results/playwright', // keeps test-results/visual (screenshots) between runs
  timeout: 60000,
  fullyParallel: true,
  workers: 4,
  reporter: [['list']],
  use: {
    timezoneId: 'Europe/Paris',
    locale: 'fr-FR',
    viewport: { width: 1280, height: 900 },
    acceptDownloads: true
  },
  projects: [
    { name: 'chrome', use: { browserName: 'chromium', channel: 'chrome' } },
    { name: 'edge', use: { browserName: 'chromium', channel: 'msedge' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } }
  ]
});
