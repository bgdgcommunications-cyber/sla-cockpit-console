// "New learner (blank)": a clean record for a real learner in the trainer file.
import { readFileSync } from 'node:fs';
import { test, expect, openApp, goToStage, JUST_AFTER_MIDNIGHT } from './helpers.mjs';

const BLANK_CONFIRM = 'Starting a new learner clears the current program goal, intake, notes, islands, delayed checks, Life Audit, 7 Tools marks, weekly routine, recordings and completed roleplays in this file.';

async function startBlankLearner(page) {
  await page.selectOption('#select-preset', 'blank');
  await expect(page.locator('#preset-confirm-text')).toHaveText(BLANK_CONFIRM);
  await page.locator('#btn-preset-confirm').click();
}

test('starts a clean record and keeps the chosen CEFR level and track', async ({ page }) => {
  await openApp(page, { at: JUST_AFTER_MIDNIGHT });
  await expect(page.locator('#select-preset option').first()).toHaveText('New learner (blank)');
  await page.selectOption('#select-cefr', 'C1');
  await page.selectOption('#select-track', '35h');
  await page.fill('#goal-audience', 'Old goal');
  await page.locator('#tool-focus-baiting').click();
  await page.fill('#input-audit-situation', 'Old audit entry');
  await page.locator('#btn-add-audit').click();

  // Cancel leaves everything as it was
  await page.selectOption('#select-preset', 'blank');
  await page.locator('#btn-preset-cancel').click();
  await expect(page.locator('#island-count-tag')).toHaveText('3 Islands');

  await startBlankLearner(page);
  await expect(page.locator('#select-preset')).toHaveValue('blank');
  await expect(page.locator('#select-cefr')).toHaveValue('C1');
  await expect(page.locator('#select-track')).toHaveValue('35h');
  await expect(page.locator('#kpi-track-sub')).toContainText('0.0h / 35h');
  await expect(page.locator('#island-count-tag')).toHaveText('0 Islands');
  await expect(page.locator('#diagnostic-notes-body')).toContainText('No diagnostic entries recorded yet.');
  await expect(page.locator('#delayed-queue-body')).toContainText('No delayed checks scheduled yet.');
  await expect(page.locator('#goal-audience')).toHaveValue('');
  await expect(page.locator('#input-workplace-text')).toHaveValue('');
  await expect(page.locator('#life-audit-list')).toHaveText('No Life Audit entries yet.');
  await expect(page.locator('#tool-focus-baiting')).toHaveText('☆ Focus this session');
  await expect(page.locator('#exchange-status')).toHaveText('Not imported yet');
  const counts = await page.evaluate(() => window.Chart.getChart('chart-l1-errors').data.datasets[0].data);
  expect(counts).toEqual([0, 0, 0, 0]);

  // Kept after reopening; Reset keeps it blank; the intake works as usual
  await page.reload();
  await expect(page.locator('#select-preset')).toHaveValue('blank');
  await expect(page.locator('#island-count-tag')).toHaveText('0 Islands');
  const reset = page.locator('#btn-reset-workspace');
  await reset.click();
  await reset.click();
  await expect(page.locator('#select-preset')).toHaveValue('blank');
  await expect(page.locator('#island-count-tag')).toHaveText('0 Islands');
  await expect(page.locator('#intake-scenario-title')).toHaveCount(0);
  await page.locator('#intake-phase-btn-2').click();
  await expect(page.locator('#intake-scenario-title')).toHaveText('Renegotiating a Delayed Go-Live');
});

test('the dossier and the first feedback file contain no sample data', async ({ page }) => {
  await openApp(page, { at: JUST_AFTER_MIDNIGHT });
  await startBlankLearner(page);
  await page.fill('#goal-audience', 'Plant managers in Germany');
  await page.fill('#input-note-text', 'First session: confident, drops /h/ under pressure.');
  await page.locator('button', { hasText: 'Save Entry' }).click();

  const [dossier] = await Promise.all([page.waitForEvent('download'), page.locator('button', { hasText: 'Export Dossier' }).click()]);
  const text = readFileSync(await dossier.path(), 'utf8');
  expect(text).toContain('Profile: New learner');
  expect(text).toContain('--- LANGUAGE ISLANDS (0) ---');
  expect(text).not.toContain('Claire');

  const [feedback] = await Promise.all([page.waitForEvent('download'), page.locator('#btn-export-feedback').click()]);
  const json = JSON.parse(readFileSync(await feedback.path(), 'utf8'));
  expect(json.data.islands).toEqual([]);
  expect(json.data.delayedQueue).toEqual([]);
  expect(json.data.notes.map((n) => n.text)).toEqual(['First session: confident, drops /h/ under pressure.']);
  expect(json.data.programGoal.audience).toBe('Plant managers in Germany');
  expect(json.data.hoursDone).toBe(0);
});

test('sample profiles still work afterwards, with their own confirmation wording', async ({ page }) => {
  await openApp(page);
  await startBlankLearner(page);
  await page.selectOption('#select-preset', 'law');
  await expect(page.locator('#preset-confirm-text')).toHaveText('Loading this profile replaces the current program goal, intake, notes, islands and delayed checks with its sample data.');
  await page.locator('#btn-preset-confirm').click();
  await expect(page.locator('#island-list')).toContainText('Liability Cap Position');
});

test('recordings from before are cleared', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Simulated microphone in Chrome and Edge only.');
  await openApp(page);
  await goToStage(page, 2);
  await page.locator('#rec-changed-task-record').click();
  await expect(page.locator('#rec-changed-task-clock')).toBeVisible();
  await page.waitForTimeout(800);
  await page.locator('#rec-changed-task-stop').click();
  await expect(page.locator('#rec-changed-task-play')).toBeVisible();
  await startBlankLearner(page);
  await expect(page.locator('#rec-changed-task-play')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('#rec-changed-task-record')).toBeVisible();
  await expect(page.locator('#rec-changed-task-play')).toHaveCount(0);
});
