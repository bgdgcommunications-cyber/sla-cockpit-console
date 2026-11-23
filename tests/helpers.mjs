// Shared helpers for the browser checks.
import { test as base, expect } from '@playwright/test';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const APP_URL = pathToFileURL(join(ROOT, 'dist', 'index.html')).href;
export const LEARNER_URL = pathToFileURL(join(ROOT, 'dist', 'learner.html')).href;
export const ORIGINAL_URL = pathToFileURL(join(ROOT, 'original.html')).href;
export const STORAGE_KEY = 'sla-cockpit-console:state';
export const LEARNER_STORAGE_KEY = 'sla-cockpit-console:learner:state';

// Every test fails if the page logs an error, throws, or tries to reach the internet.
export const test = base.extend({
  page: async ({ page, context }, use) => {
    const problems = [];
    const outsideRequests = [];
    await context.route(/^https?:\/\//, (route) => {
      outsideRequests.push(route.request().url());
      return route.abort();
    });
    page.on('pageerror', (err) => problems.push(`Page error: ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error' || msg.type() === 'warning') problems.push(`Console ${msg.type()}: ${msg.text()}`);
    });
    await use(page);
    expect(problems, 'no console errors, warnings or page errors').toEqual([]);
    expect(outsideRequests, 'no requests to outside websites').toEqual([]);
  }
});
export { expect };

// Fixed "now" values, in Paris time.
// 00:30 on Nov 24 is still Nov 23 in UTC: the old toISOString() code got this wrong.
export const JUST_AFTER_MIDNIGHT = new Date('2026-11-24T00:30:00+01:00');

export async function openApp(page, { at, url = APP_URL } = {}) {
  if (at) await page.clock.setFixedTime(at);
  await page.goto(url);
  await expect(page.locator('#kpi-track-val')).not.toHaveText('');
  // The learner file has 3 icons (no Trainer Cockpit / Student Portal switch); the trainer file has 5.
  const icons = url === LEARNER_URL ? 3 : 5;
  await page.waitForFunction((n) => document.querySelectorAll('svg.lucide').length >= n, icons);
}

export async function savedState(page) {
  return page.evaluate((key) => JSON.parse(localStorage.getItem(key) || 'null'), STORAGE_KEY);
}

export async function goToStage(page, n) {
  await page.locator(`#stage-btn-${n}`).click();
}
