// Session Length (20h track): 60-minute sessions log 1 hour, 75-minute sessions 1.25 hours.
import { readFileSync } from 'node:fs';
import { test, expect, openApp, LEARNER_URL } from './helpers.mjs';

test('60-minute sessions add 1 hour per Log Completed Block, and the choice is remembered', async ({ page }) => {
  await openApp(page);
  await expect(page.locator('#select-session-length')).toHaveValue('75'); // unchanged default
  await expect(page.locator('#kpi-track-sub')).toHaveText('6.0h / 20h · 1–1.5h/wk · 75m weekly');
  await page.selectOption('#select-session-length', '60');
  await expect(page.locator('#kpi-track-sub')).toHaveText('6.0h / 20h · 1h/wk · 60m weekly');
  await page.locator('button', { hasText: 'Log Completed Block' }).click();
  await expect(page.locator('#kpi-track-sub')).toHaveText('7.0h / 20h · 1h/wk · 60m weekly');
  await page.reload();
  await expect(page.locator('#select-session-length')).toHaveValue('60');
  await expect(page.locator('#kpi-track-sub')).toHaveText('7.0h / 20h · 1h/wk · 60m weekly');

  // 20 sessions of 60 minutes reach exactly 20 hours
  await page.locator('#select-preset').selectOption('blank');
  await page.locator('#btn-preset-confirm').click();
  for (let i = 0; i < 20; i++) await page.locator('button', { hasText: 'Log Completed Block' }).click();
  await expect(page.locator('#kpi-track-sub')).toHaveText('20.0h / 20h · 1h/wk · 60m weekly');
});

test('hidden on the 35h track, which keeps its 45-minute blocks', async ({ page }) => {
  await openApp(page);
  await page.selectOption('#select-track', '35h');
  await expect(page.locator('#session-length-group')).toBeHidden();
  await page.locator('button', { hasText: 'Log Completed Block' }).click();
  await expect(page.locator('#kpi-track-sub')).toContainText('6.8h / 35h');
  await page.selectOption('#select-track', '20h');
  await expect(page.locator('#session-length-group')).toBeVisible();
});

test('the session length travels to the learner in the feedback file', async ({ page, context }) => {
  await openApp(page);
  await page.selectOption('#select-session-length', '60');
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#btn-export-feedback').click()]);
  const path = await download.path();
  expect(JSON.parse(readFileSync(path, 'utf8')).data.sessionMinutes).toBe(60);

  const learner = await context.newPage();
  await openApp(learner, { url: LEARNER_URL });
  const [chooser] = await Promise.all([learner.waitForEvent('filechooser'), learner.locator('#btn-import-feedback').click()]);
  await chooser.setFiles(path);
  await expect(learner.locator('#import-review')).toBeVisible();
  await learner.locator('#btn-apply-import').click();
  await expect(learner.locator('#kpi-track-sub')).toHaveText('6.0h / 20h · 1h/wk · 60m weekly');
  await expect(learner.locator('#select-session-length')).toHaveValue('60');
});
