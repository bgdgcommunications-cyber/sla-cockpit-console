// Click-through of every feature that existed in the original file, to make
// sure each one still works exactly as before.
import { test, expect, openApp, goToStage } from './helpers.mjs';

test('top controls, KPIs and role lenses', async ({ page }) => {
  await openApp(page);
  await expect(page.locator('#role-badge')).toHaveText('TRAINER COACHING COCKPIT');
  await expect(page.locator('#kpi-track-val')).toHaveText('20h Standard');
  await expect(page.locator('#kpi-track-sub')).toHaveText('6.0h / 20h · 1–1.5h/wk · 75m weekly');
  await expect(page.locator('#kpi-caf-val')).toHaveText('Accuracy Mode');
  await expect(page.locator('#kpi-fading-val')).toHaveText('Stage 2 · Independent');
  await expect(page.locator('#kpi-fading-sub')).toHaveText('2 tasks awaiting 14-day delayed check');
  await expect(page.locator('#kpi-islands-val')).toHaveText('3 Islands (2 verified)');
  await expect(page.locator('#role-lens-fsi')).toContainText('Trainer Cockpit View:');

  await page.locator('#btn-role-student').click();
  await expect(page.locator('#role-badge')).toHaveText('STUDENT PRACTICE PORTAL');
  await expect(page.locator('#role-lens-fsi')).toContainText('Student Portal View:');
  await expect(page.locator('#notes-panel-heading')).toHaveText('Session Feedback & Self-Evaluation Log');
  await page.locator('#btn-role-trainer').click();
  await expect(page.locator('#notes-panel-heading')).toHaveText('Trainer Diagnostic Notes & Independence Log');

  await page.selectOption('#select-track', '35h');
  await expect(page.locator('#kpi-track-val')).toHaveText('35h Intensive');
  await expect(page.locator('#pacing-track-tag')).toHaveText('35h Intensive · 3+h/wk · 45m Cognitive Blocks');
  await page.selectOption('#select-cefr', 'C1');
  await expect(page.locator('#caf-workspace-panel')).toContainText('CEFR C1');
});

test('01 CAF balancer: modes, sliders, timers and error tagger', async ({ page }) => {
  await openApp(page);
  await expect(page.locator('#pct-accuracy')).toHaveText('78%');
  await page.locator('#slider-novelty').fill('5');
  await page.locator('#slider-pressure').fill('5');
  await page.locator('#slider-prep').fill('15');
  await expect(page.locator('#caf-tradeoff-note')).toContainText('High Cognitive Overload Risk:');
  await expect(page.locator('#kpi-caf-sub')).toHaveText('15s prep · Novelty 5/5 · Pressure 5/5');

  // Accuracy: log an error occurrence → count and chart update
  await page.locator('.tagger-btn', { hasText: 'Adverb Placement' }).click();
  await page.locator('button', { hasText: '+ Log Occurrence' }).click();
  await expect(page.locator('.tagger-btn', { hasText: 'Adverb Placement' }).locator('.mono-readout')).toHaveText('5');
  const chartCount = await page.evaluate(() => window.Chart.getChart('chart-l1-errors').data.datasets[0].data[2]);
  expect(chartCount).toBe(5);

  // Fluency: countdown runs
  await page.locator('#btn-caf-fluency').click();
  await expect(page.locator('#fluency-timer-display')).toHaveText('01:00');
  await page.locator('button', { hasText: '45s' }).click();
  await expect(page.locator('#fluency-timer-display')).toHaveText('00:45');
  await page.locator('#btn-fluency-toggle').click();
  await expect(page.locator('#fluency-timer-display')).toHaveText('00:44', { timeout: 3000 });
  await page.locator('#btn-fluency-toggle').click();
  await page.locator('#caf-workspace-panel button', { hasText: 'Reset' }).click();
  await expect(page.locator('#fluency-timer-display')).toHaveText('01:00');

  // Complexity scenario
  await page.locator('#btn-caf-complexity').click();
  await expect(page.locator('#caf-workspace-panel')).toContainText('Conflicting Stakeholder Priorities Under Budget Freeze');
});

test('02 support fading: stages, wait cue, scheduler, pass and re-teach', async ({ page }) => {
  await openApp(page);
  await goToStage(page, 1);
  await expect(page.locator('#fading-stage-detail')).toContainText('Stage 01 · Coached Practice');
  await page.locator('button', { hasText: 'Fade Phrase Frame → Stage 2' }).click();
  await expect(page.locator('#fading-stage-detail')).toContainText('Stage 02 · Independent Execution');
  await page.locator('button', { hasText: 'Evaluate & Prompt → Stage 3' }).click();
  await expect(page.locator('#stage-btn-3')).toHaveClass(/is-current/);
  await page.locator('button', { hasText: 'Start 3.0s Pause Cue' }).click();
  await expect(page.locator('#wait-timer-display')).toHaveText('0.0s · Prompt Ready', { timeout: 6000 });
  await page.locator('#fading-stage-detail button', { hasText: 'Reset' }).click();
  await expect(page.locator('#wait-timer-display')).toHaveText('3.0s');
  await page.locator('button', { hasText: 'Schedule 14-Day Check → Stage 4' }).click();
  await expect(page.locator('#kpi-fading-val')).toHaveText('Stage 4 · 14d Check');

  // Empty title is refused, as before
  await page.locator('button', { hasText: /^Schedule$/ }).click();
  await expect(page.locator('#dq-form-msg')).toHaveText('Please enter a changed parallel task description before scheduling.');

  await expect(page.locator('#delayed-count-badge')).toHaveText('2 Pending');
  const row = page.locator('#delayed-queue-body tr').first();
  await row.locator('button', { hasText: 'Re-teach' }).click();
  await expect(row).toContainText('Re-teach');
  await expect(page.locator('#delayed-count-badge')).toHaveText('1 Pending');
});

test('03 FSI drills and language islands', async ({ page }) => {
  await openApp(page);
  await expect(page.locator('#fsi-drill-stage')).toContainText('Slot 1 / 3');
  await page.locator('button', { hasText: 'Next Slot Pair →' }).click();
  await expect(page.locator('#fsi-drill-stage')).toContainText('Slot 2 / 3');

  await page.locator('#btn-drill-trans').click();
  await page.locator('summary', { hasText: 'Reveal Target Transformation' }).click();
  await expect(page.locator('#fsi-drill-stage')).toContainText('We analyzed the budget carefully.');
  await page.locator('button', { hasText: 'Next Cue →' }).click();
  await expect(page.locator('#fsi-drill-stage')).toContainText('Prompt 2 / 2');

  await page.locator('#btn-drill-exp').click();
  await expect(page.locator('#fsi-drill-stage')).toContainText('3-Step Build');

  await page.locator('#btn-drill-resp').click();
  await page.locator('button', { hasText: 'Trigger 3.0s Buffer' }).click();
  await expect(page.locator('#buffer-timer-display')).toHaveText('0.0s · Buffer Miss', { timeout: 6000 });
  await page.locator('button', { hasText: 'Started < 3s' }).click();
  await page.locator('button', { hasText: 'Stalled > 3s' }).click();
  await expect(page.locator('#kpi-islands-sub')).toHaveText('1/2 < 3.0s hits');
  await page.locator('button', { hasText: 'Next Q' }).click();

  // Islands: practice recall, verify, add (with the old behaviors for now)
  const first = page.locator('.island-card').first();
  await first.locator('button', { hasText: 'Practice Recall' }).click();
  await expect(first.locator('p')).toHaveClass(/island-text-hidden/);
  await first.locator('button', { hasText: 'Reveal' }).click();
  await first.locator('button', { hasText: 'Unverify' }).click();
  await expect(page.locator('#kpi-islands-val')).toHaveText('3 Islands (1 verified)');
  await page.locator('button', { hasText: 'Save Island' }).click();
  await expect(page.locator('#island-form-msg')).toHaveText('Enter a topic title and at least 15 characters for the passage.');
  await page.fill('#input-island-title', 'New island');
  await page.fill('#input-island-tier1', 'A short passage about the project.');
  await page.fill('#input-island-bridge', 'How does your team plan projects?');
  await page.locator('button', { hasText: 'Save Island' }).click();
  await expect(page.locator('#island-count-tag')).toHaveText('4 Islands');
});

test('04 workplace workbench', async ({ page }) => {
  await openApp(page);
  await expect(page.locator('#workbench-analysis-output')).toContainText('Detected FR-L1 make/do calque');
  await page.locator('#btn-prag-hedged').click();
  await expect(page.locator('#workbench-analysis-output')).toContainText('Finance Calibration (HEDGED)');
  await page.selectOption('#select-industry', 'Administration');
  await expect(page.locator('#input-workplace-text')).toHaveValue(/board meeting is reported/);
  await page.fill('#input-workplace-text', 'All good here.');
  await expect(page.locator('#workbench-analysis-output')).toContainText('No overt calque keywords flagged');
  await page.locator('button', { hasText: 'Load Domain Sample' }).click();
  await expect(page.locator('#input-workplace-text')).toHaveValue(/board meeting is reported/);
  await page.locator('button', { hasText: 'Queue 14-Day Check' }).click();
  await expect(page.locator('#delayed-queue-body tr').first()).toContainText('Administration Workplace Rewrite (Uncued)');
});

test('05 pacing, charts, notes, reset', async ({ page }) => {
  await openApp(page);
  await expect(page.locator('#pacing-block-strip .block-cell')).toHaveCount(5);
  await page.locator('button', { hasText: 'Log Completed Block' }).click();
  await expect(page.locator('#kpi-track-sub')).toContainText('7.3h / 20h');

  await page.locator('button', { hasText: 'Save Entry' }).click(); // empty: ignored, as before
  await expect(page.locator('#diagnostic-notes-body tr')).toHaveCount(2);
  await page.selectOption('#select-note-support', 'Coached Model Needed');
  await page.fill('#input-note-text', 'Needed a model for the /h/ in "hedging".');
  await page.locator('button', { hasText: 'Save Entry' }).click();
  await expect(page.locator('#diagnostic-notes-body tr')).toHaveCount(3);

  // Reset needs two clicks, then restores the sample profile
  const reset = page.locator('#btn-reset-workspace');
  await reset.click();
  await expect(reset).toHaveText('Confirm Reset');
  await reset.click();
  await expect(reset).toHaveText('Reset');
  await expect(page.locator('#diagnostic-notes-body tr')).toHaveCount(2);
  await expect(page.locator('#kpi-track-sub')).toContainText('6.0h / 20h');
});

test('keyboard: jump links and visible focus', async ({ page }) => {
  await openApp(page);
  await page.locator('a.jump-link', { hasText: 'Pacing & Analytics' }).click();
  await expect(page).toHaveURL(/#sec-pacing$/);
  await page.locator('#btn-role-trainer').focus();
  await page.keyboard.press('Tab');
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  expect(outline).not.toBe('none');
});
