// Phase 2 checks: A1 Diagnostic Intake, A2 Program Goal, A3 Prompt Cue and stage rules.
import { readFileSync } from 'node:fs';
import { test, expect, openApp, savedState, goToStage, JUST_AFTER_MIDNIGHT, STORAGE_KEY } from './helpers.mjs';

const errorCounts = (page) => page.evaluate(() => {
  const d = window.Chart.getChart('chart-l1-errors').data.datasets[0].data;
  return { h_elision: d[0], rhythm: d[1], adverb: d[2], makedo: d[3] };
});

async function exportText(page) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('button', { hasText: 'Export Dossier' }).click()
  ]);
  return readFileSync(await download.path(), 'utf8');
}

// ---------------------------------------------------------------------------
// A1 Diagnostic Intake
// ---------------------------------------------------------------------------
test.describe('A1 diagnostic intake', () => {
  test('module 00 shows in the Trainer Cockpit only', async ({ page }) => {
    await openApp(page);
    await expect(page.locator('#sec-intake')).toBeVisible();
    await expect(page.locator('a.jump-link', { hasText: 'Diagnostic Intake' })).toBeVisible();
    await expect(page.locator('#sec-intake .section-heading')).toHaveText('15-Minute Diagnostic Intake Protocol');
    await page.locator('#btn-role-student').click();
    await expect(page.locator('#sec-intake')).toBeHidden();
    await expect(page.locator('a.jump-link', { hasText: 'Diagnostic Intake' })).toBeHidden();
    await page.reload();
    await expect(page.locator('#sec-intake')).toBeHidden();
  });

  test('full intake with the sample learner: Save Intake adds a summary to the log and the export', async ({ page }) => {
    await openApp(page, { at: JUST_AFTER_MIDNIGHT }); // local date 2026-11-24
    const before = await errorCounts(page);
    expect(before).toEqual({ h_elision: 5, rhythm: 6, adverb: 4, makedo: 3 });

    // Phase 1: countdown + flags
    await page.locator('#intake-phase-btn-1').click();
    await expect(page.locator('#intake-timer-display')).toHaveText('03:00');
    await page.locator('#btn-intake-timer').click();
    await expect(page.locator('#intake-timer-display')).toHaveText(/02:5\d/, { timeout: 4000 });
    await page.locator('#btn-intake-timer').click(); // pause
    await page.locator('#intake-flag-syllableTiming').click();
    await expect(page.locator('#intake-flag-syllableTiming')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#intake-flag-syllableTiming')).toContainText('Flagged');
    await expect(page.locator('#intake-flag-glottalElision')).toContainText('Not flagged');

    // Phase 2: scenario card for B2, sliders, freezing stopwatch
    await page.locator('#intake-phase-btn-2').click();
    await expect(page.locator('#intake-timer-display')).toHaveText('07:00');
    await expect(page.locator('#intake-scenario-title')).toHaveText('A Delayed Client Dashboard');
    await expect(page.locator('#intake-phase-detail')).toContainText('Unassisted: no notes, no phrase frames, no visual aids.');
    await page.locator('#intake-score-structure').fill('2');
    await page.locator('#intake-score-pragmatics').fill('4');
    await expect(page.locator('#intake-score-val-pragmatics')).toHaveText('4 / 5');
    await page.locator('#btn-intake-freeze').click();
    await expect(page.locator('#btn-intake-freeze')).toHaveText('Learner Resumes');
    await page.waitForTimeout(1200);
    await page.locator('#btn-intake-freeze').click();
    await expect(page.locator('#intake-freeze-stats')).toHaveText(/^Longest pause: [12]\.\ds · Pauses timed: 1$/);

    // Phase 3: probes with hidden targets
    await page.locator('#intake-phase-btn-3').click();
    const probe1 = page.locator('#intake-phase-detail .aside-box').nth(0);
    await expect(probe1.getByText('"I made a decision yesterday."')).toBeHidden();
    await probe1.locator('summary', { hasText: 'Reveal Target Answer' }).click();
    await expect(probe1.getByText('"I made a decision yesterday."')).toBeVisible();
    await probe1.locator('button', { hasText: 'Not yet' }).click();
    await expect(probe1.getByText('"I made a decision yesterday."')).toBeVisible(); // stays open
    await expect(probe1.locator('button', { hasText: 'Not yet' })).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#intake-phase-detail .aside-box').nth(1).locator('button', { hasText: 'Partly' }).click();
    await page.locator('#intake-phase-detail .aside-box').nth(2).locator('button', { hasText: 'Correct' }).click();
    await expect(page.locator('#intake-phase-detail .aside-box').nth(2)).toContainText('Recorded in the intake summary only.');

    // Phase 4: Tool T1 fields fill the Program Goal card too
    await page.locator('#intake-phase-btn-4').click();
    await page.fill('#intake-goal-audience', 'London-based CFO and audit committee');
    await page.fill('#intake-goal-action', 'Explain quarterly variances on audit calls');
    await page.fill('#intake-goal-conditions', 'No notes, live questions');
    await page.fill('#intake-goal-criteria', 'Three hedges, no adverb errors');
    await expect(page.locator('#goal-audience')).toHaveValue('London-based CFO and audit committee');

    // Save Intake
    await page.locator('#btn-save-intake').click();
    await expect(page.locator('#btn-save-intake')).toBeDisabled();
    await expect(page.locator('#intake-save-msg')).toHaveText('Intake saved on 2026-11-24: summary added to the Diagnostic Notes log and error counts updated.');
    const firstNote = page.locator('#diagnostic-notes-body tr').first();
    await expect(firstNote).toContainText('2026-11-24');
    await expect(firstNote).toContainText('Diagnostic Intake (15 min)');
    await expect(firstNote).toContainText('Baseline Intake');
    await expect(firstNote).toContainText('Phase 1: syllable timing flagged; glottal elision not flagged. Phase 2 (B2 card): intelligibility & word stress 3/5; structural stability & adverb placement 2/5; pragmatic softening & hedging 4/5; longest pause');
    await expect(firstNote).toContainText('(1 pause). Phase 3: make vs. take, not yet; verb–adverb–object, partly; softening, correct.');

    // Flagged problems were added to the matching error counts ("Partly" counts too)
    expect(await errorCounts(page)).toEqual({ h_elision: 5, rhythm: 7, adverb: 5, makedo: 4 });
    await page.locator('#btn-save-intake').click({ force: true }); // disabled: must not count twice
    expect(await errorCounts(page)).toEqual({ h_elision: 5, rhythm: 7, adverb: 5, makedo: 4 });

    // The export includes the program goal and intake summary
    const text = await exportText(page);
    expect(text).toContain('--- PROGRAM GOAL (TOOL T1 NEEDS MATRIX) ---\nTarget Audience: London-based CFO and audit committee\nObservable Action: Explain quarterly variances on audit calls\nExecution Conditions: No notes, live questions\nMastery Criteria: Three hedges, no adverb errors\n');
    expect(text).toContain('--- DIAGNOSTIC INTAKE SUMMARY ---\n* 2026-11-24: Phase 1: syllable timing flagged;');
    expect(text).toContain('* 2026-11-24 [Baseline Intake] Diagnostic Intake (15 min): Phase 1:');

    // Everything survives a reload; Start New Intake then clears the form
    await page.reload();
    await expect(page.locator('#btn-save-intake')).toBeDisabled();
    await expect(page.locator('#btn-new-intake')).toBeVisible();
    await expect(page.locator('#diagnostic-notes-body tr').first()).toContainText('Baseline Intake');
    expect(await errorCounts(page)).toEqual({ h_elision: 5, rhythm: 7, adverb: 5, makedo: 4 });
    await page.locator('#btn-new-intake').click();
    await expect(page.locator('#btn-save-intake')).toBeEnabled();
    await expect(page.locator('#btn-new-intake')).toBeHidden();
    await expect(page.locator('#intake-flag-syllableTiming')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#goal-audience')).toHaveValue('London-based CFO and audit committee'); // the goal stays
  });

  test('the scenario card follows the CEFR level', async ({ page }) => {
    await openApp(page);
    await page.locator('#intake-phase-btn-2').click();
    await page.selectOption('#select-cefr', 'C1');
    await expect(page.locator('#intake-scenario-title')).toHaveText('Renegotiating a Delayed Go-Live');
    await page.selectOption('#select-cefr', 'B1');
    await expect(page.locator('#intake-scenario-title')).toHaveText('A Three-Week Delay on an Installation');
    await expect(page.locator('#intake-phase-detail')).toContainText('Scenario Card (CEFR B1)');
  });

  test('an intake in progress survives a reload', async ({ page }) => {
    await openApp(page);
    await page.locator('#intake-flag-glottalElision').click();
    await page.locator('#intake-phase-btn-3').click();
    await page.locator('#intake-phase-detail .aside-box').nth(0).locator('button', { hasText: 'Correct' }).click();
    await page.reload();
    await expect(page.locator('#intake-phase-btn-3')).toHaveClass(/is-current/);
    await expect(page.locator('#intake-phase-detail .aside-box').nth(0).locator('button', { hasText: 'Correct' })).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#intake-phase-btn-1').click();
    await expect(page.locator('#intake-flag-glottalElision')).toHaveAttribute('aria-pressed', 'true');
  });
});

// ---------------------------------------------------------------------------
// A2 Program Goal
// ---------------------------------------------------------------------------
test.describe('A2 program goal', () => {
  test('trainer edits the goal; the Student Portal shows it read-only', async ({ page }) => {
    await openApp(page);
    await expect(page.locator('#program-goal-note')).toHaveText('Agreed with the learner in Phase 4 of the Diagnostic Intake. Edit any time; the learner sees it read-only.');
    await expect(page.locator('#goal-audience')).toHaveAttribute('placeholder', 'e.g., Anglo-American C-suite executives, non-native European supplier teams');
    await page.fill('#goal-audience', 'Supplier teams in Germany');
    await page.fill('#goal-action', 'Negotiate delivery changes on calls');
    await page.fill('#goal-conditions', 'Unassisted, by phone');
    await page.fill('#goal-criteria', 'Two softening moves per call');

    await page.locator('#btn-role-student').click();
    const card = page.locator('#program-goal');
    await expect(card).toBeVisible();
    await expect(card.locator('textarea, input')).toHaveCount(0);
    await expect(card).toContainText('Supplier teams in Germany');
    await expect(card).toContainText('Two softening moves per call');
    await expect(page.locator('#program-goal-note')).toBeHidden();

    await page.reload();
    await expect(card).toContainText('Negotiate delivery changes on calls');
  });

  test('an empty goal shows the learner a short message', async ({ page }) => {
    await openApp(page);
    await page.locator('#btn-role-student').click();
    await expect(page.locator('#program-goal-note')).toHaveText('Your trainer will set your program goal with you in your first session.');
  });

  test('loading another sample profile clears the goal and intake', async ({ page }) => {
    await openApp(page);
    await page.fill('#goal-audience', 'Someone');
    await page.locator('#intake-flag-syllableTiming').click();
    await page.selectOption('#select-preset', 'law');
    await expect(page.locator('#preset-confirm')).toContainText('Loading this profile replaces the current program goal, intake, notes, islands and delayed checks with its sample data.');
    await page.locator('#btn-preset-confirm').click();
    await expect(page.locator('#goal-audience')).toHaveValue('');
    await expect(page.locator('#intake-flag-syllableTiming')).toHaveAttribute('aria-pressed', 'false');
  });

  test('saved data from Phase 1 (no goal or intake yet) still loads', async ({ page }) => {
    await openApp(page);
    await page.locator('#btn-caf-fluency').click(); // writes Phase 1-shaped state…
    await page.evaluate((key) => {
      const s = JSON.parse(localStorage.getItem(key));
      delete s.programGoal; delete s.intakeDraft; delete s.intakes; delete s.chimeOn; s.schemaVersion = 1;
      localStorage.setItem(key, JSON.stringify(s));
    }, STORAGE_KEY);
    await page.reload();
    await expect(page.locator('#btn-caf-fluency')).toHaveClass(/is-active/);
    await expect(page.locator('#goal-audience')).toHaveValue('');
    await expect(page.locator('#btn-save-intake')).toBeEnabled();
  });
});

// ---------------------------------------------------------------------------
// A3 Prompt Cue and automatic stage rules
// ---------------------------------------------------------------------------
test.describe('A3 prompt cue and stage rules', () => {
  test.beforeEach(async ({ page }) => {
    // Count the tones the chime plays (no sound reaches the test machine's speakers).
    await page.addInitScript(() => {
      window.__tones = 0;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const original = Ctx.prototype.createOscillator;
      Ctx.prototype.createOscillator = function () { window.__tones += 1; return original.call(this); };
    });
  });

  test('Prompt Cue highlights the panel, chimes, and starts the 3-second pause; the chime can be muted', async ({ page }) => {
    await openApp(page);
    const hasAudio = await page.evaluate(() => !!(window.AudioContext || window.webkitAudioContext));
    await goToStage(page, 3);
    await page.locator('#btn-prompt-cue').click();
    await expect(page.locator('#fading-stage-detail')).toHaveClass(/is-cued/);
    await expect(page.locator('#wait-timer-display')).toHaveText('0.0s · Prompt Ready', { timeout: 6000 });
    await expect(page.locator('#fading-stage-detail')).not.toHaveClass(/is-cued/);
    if (hasAudio) expect(await page.evaluate(() => window.__tones)).toBe(2);

    await page.locator('#btn-chime-toggle').click();
    await expect(page.locator('#btn-chime-toggle')).toHaveText('Chime: Off');
    await page.locator('#btn-prompt-cue').click();
    if (hasAudio) expect(await page.evaluate(() => window.__tones)).toBe(2); // muted: no new tones
    await page.reload();
    await expect(page.locator('#btn-chime-toggle')).toHaveText('Chime: Off');
  });

  test('Self-repaired schedules the delayed check and moves to Stage 4', async ({ page }) => {
    await openApp(page, { at: JUST_AFTER_MIDNIGHT });
    await goToStage(page, 3);
    await expect(page.locator('#input-s3-task')).toHaveValue('Delivery options brief (changed prompt, new listener)');
    await expect(page.locator('#select-s3-days option[value="14"]')).toHaveText('14 Days (Dec 08)');
    await page.locator('#btn-self-repaired').click();
    await expect(page.locator('#stage-btn-4')).toHaveClass(/is-current/);
    await expect(page.locator('#kpi-fading-val')).toHaveText('Stage 4 · 14d Check');
    const row = page.locator('#delayed-queue-body tr').first();
    await expect(row).toContainText('Delivery options brief (changed prompt, new listener)');
    await expect(row).toContainText('2026-12-08');
    await expect(row).toContainText('Due in 14 days');
    await expect(page.locator('#dq-form-msg')).toHaveText('Self-repair logged. Delayed check scheduled for 2026-12-08. Moved to Stage 4.');
    const note = page.locator('#diagnostic-notes-body tr').first();
    await expect(note).toContainText('Stage 3 · Prompt-Before-Tell');
    await expect(note).toContainText('3s Self-Repair');
    await expect(note).toContainText('Self-repaired after the prompt cue. Delayed check scheduled for 2026-12-08: Delivery options brief (changed prompt, new listener).');

    // The 7-day option and an edited task name work too
    await goToStage(page, 3);
    await page.fill('#input-s3-task', 'Explain the split delivery to a new buyer');
    await page.selectOption('#select-s3-days', '7');
    await page.locator('#btn-self-repaired').click();
    await expect(page.locator('#delayed-queue-body tr').first()).toContainText('Explain the split delivery to a new buyer');
    await expect(page.locator('#delayed-queue-body tr').first()).toContainText('2026-12-01');
    await page.reload();
    await expect(page.locator('#delayed-queue-body tr').first()).toContainText('Explain the split delivery to a new buyer');
  });

  test('Needed a model logs it and stays in Stage 3', async ({ page }) => {
    await openApp(page);
    await goToStage(page, 3);
    const pendingBefore = await page.locator('#delayed-count-badge').textContent();
    await page.locator('#btn-needed-model').click();
    await expect(page.locator('#stage-btn-3')).toHaveClass(/is-current/);
    await expect(page.locator('#stage3-msg')).toHaveText('Model logged. Staying in Stage 3: give a new changed sentence, then cue again.');
    const note = page.locator('#diagnostic-notes-body tr').first();
    await expect(note).toContainText('Coached Model Needed');
    await expect(note).toContainText('Needed a model after the prompt cue. Stayed in Stage 3.');
    await expect(page.locator('#delayed-count-badge')).toHaveText(pendingBefore);
  });

  test('Re-teach sends the task back to Stage 2 with a short notice', async ({ page }) => {
    await openApp(page);
    await goToStage(page, 4);
    const row = page.locator('#delayed-queue-body tr').first();
    await row.locator('button', { hasText: 'Re-teach' }).click();
    await expect(page.locator('#stage-btn-2')).toHaveClass(/is-current/);
    await expect(page.locator('#kpi-fading-val')).toHaveText('Stage 2 · Independent');
    const notice = page.locator('#delayed-queue-notice');
    await expect(notice).toBeVisible();
    await expect(notice).toHaveText("Re-teach: 'Reschedule Audit Sign-off (Variant B)' was not retained. Support Fading is back at Stage 2 (Independent Execution) for a new changed task.");
    await page.locator('#delayed-queue-body tr').nth(1).locator('button', { hasText: 'Pass' }).click();
    await expect(notice).toBeHidden();
    await page.reload();
    await expect(page.locator('#stage-btn-2')).toHaveClass(/is-current/);
  });

  test('the Student Portal keeps the plain 3-second timer only', async ({ page }) => {
    await openApp(page);
    await page.locator('#btn-role-student').click();
    await goToStage(page, 3);
    await expect(page.locator('#wait-timer-display')).toBeVisible();
    await expect(page.locator('#btn-prompt-cue')).toHaveCount(0);
    await expect(page.locator('#btn-self-repaired')).toHaveCount(0);
    await expect(page.locator('#btn-needed-model')).toHaveCount(0);
  });

  test('new buttons meet the 44-pixel touch target', async ({ page }) => {
    await openApp(page);
    await goToStage(page, 3);
    for (const id of ['#btn-prompt-cue', '#btn-chime-toggle', '#btn-self-repaired', '#btn-needed-model', '#btn-save-intake', '#btn-intake-timer']) {
      const box = await page.locator(id).boundingBox();
      expect(box.height, id).toBeGreaterThanOrEqual(44);
    }
  });
});
