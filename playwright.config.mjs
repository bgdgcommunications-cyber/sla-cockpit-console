// Automated browser checks for the console (run: npm test).
// Chrome and Edge use the browsers installed on this computer; Firefox and
// WebKit (the engine inside Safari) use Playwright's test builds.
import { defineConfig } from '@playwright/test';

// Chrome and Edge get a simulated microphone (a test tone) and auto-accept the
// microphone prompt, so voice recording (B1) can be tested without a person.
const FAKE_MICROPHONE = { args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] };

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
    { name: 'chrome', use: { browserName: 'chromium', channel: 'chrome', launchOptions: FAKE_MICROPHONE } },
    { name: 'edge', use: { browserName: 'chromium', channel: 'msedge', launchOptions: FAKE_MICROPHONE } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } }
  ]
});
