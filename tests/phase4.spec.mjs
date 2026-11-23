// Phase 4 checks: A10 learner edition, A8 feedback file exchange.
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import {
  test, expect, openApp, goToStage, JUST_AFTER_MIDNIGHT,
  APP_URL, LEARNER_URL, STORAGE_KEY, LEARNER_STORAGE_KEY
} from './helpers.mjs';

const WELCOME = 'Welcome! Import the feedback file from your trainer to load your program goal, notes and practice items.';

async function exportFile(page, buttonId) {
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator(buttonId).click()]);
  return { path: await download.path(), name: download.suggestedFilename() };
}

async function importFile(page, buttonId, files) {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator(buttonId).click()]);
  await chooser.setFiles(files);
}

// Reading the chosen file takes a moment: wait for the review panel before reading its lines.
async function reviewLines(page) {
  await expect(page.locator('#import-review')).toBeVisible();
  return page.locator('#import-review-lines li').allTextContents();
}

// ---------------------------------------------------------------------------
// A10 Learner edition
// ---------------------------------------------------------------------------
test.describe('A10 learner edition', () => {
  test('no Trainer Cockpit, no module 00, no trainer notes form; starts empty', async ({ page }) => {
    await openApp(page, { url: LEARNER_URL });
    await expect(page).toHaveTitle('Adult Professional English Coaching & Practice Workbench · Learner Edition');
    await expect(page.locator('#role-badge')).toHaveText('STUDENT PRACTICE PORTAL');
    for (const sel of ['#btn-role-trainer', '#btn-role-student', '#sec-intake', 'a[href="#sec-intake"]', '#select-preset', '#btn-reset-workspace', '#preset-confirm', '#note-form-title', '#select-note-support']) {
      await expect(page.locator(sel), sel).toHaveCount(0);
    }
    await expect(page.locator('#learner-welcome')).toHaveText(WELCOME);
    await expect(page.locator('#learner-welcome')).toBeVisible();

    // Empty start (Q6)
    await expect(page.locator('#island-list')).toContainText('No Language Islands saved yet.');
    await expect(page.locator('#diagnostic-notes-body')).toContainText('No diagnostic entries recorded yet.');
    await expect(page.locator('#delayed-queue-body')).toContainText('No delayed checks scheduled yet.');
    await expect(page.locator('#program-goal-note')).toHaveText('Your trainer will set your program goal with you in your first session.');
    await expect(page.locator('#kpi-track-sub')).toContainText('0.0h / 20h');
    await expect(page.locator('#routine-card')).toBeVisible();
    await expect(page.locator('#notes-panel-heading')).toHaveText('Session Feedback & Self-Evaluation Log');

    // No Prompt Cue; the learner file can't be switched to the Trainer Cockpit, even by code
    await goToStage(page, 3);
    await expect(page.locator('#btn-prompt-cue')).toHaveCount(0);
    await page.evaluate(() => setPerspective('trainer'));
    await expect(page.locator('#role-badge')).toHaveText('STUDENT PRACTICE PORTAL');
  });

  test('self-evaluation notes (Q7)', async ({ page }) => {
    await openApp(page, { url: LEARNER_URL, at: JUST_AFTER_MIDNIGHT });
    await expect(page.locator('#selfeval-form-title')).toHaveText('Add Self-Evaluation Note');
    await expect(page.locator('label[for="input-selfeval-text"]')).toHaveText('What went well, and what to work on next');
    await page.fill('#input-selfeval-text', 'Held my island for 60 seconds; still drop the /h/ in "hotel".');
    await page.locator('#btn-save-selfeval').click();
    const row = page.locator('#diagnostic-notes-body tr').first();
    await expect(row).toContainText('2026-11-24');
    await expect(row).toContainText('Self-Evaluation');
    await expect(row).toContainText('Held my island for 60 seconds');
    await page.reload();
    await expect(page.locator('#diagnostic-notes-body tr').first()).toContainText('Held my island for 60 seconds');
    const box = await page.locator('#btn-save-selfeval').boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
  });

  test('the trainer file and the learner file keep separate saved data', async ({ page, context }) => {
    await openApp(page);
    await page.fill('#input-note-text', 'Trainer-only note.');
    await page.locator('button', { hasText: 'Save Entry' }).click();

    const learner = await context.newPage();
    await openApp(learner, { url: LEARNER_URL });
    await expect(learner.locator('#diagnostic-notes-body')).not.toContainText('Trainer-only note.');
    await learner.fill('#input-selfeval-text', 'Learner-only note.');
    await learner.locator('#btn-save-selfeval').click();

    await page.reload();
    await expect(page.locator('#diagnostic-notes-body')).toContainText('Trainer-only note.');
    await expect(page.locator('#diagnostic-notes-body')).not.toContainText('Learner-only note.');
    const keys = await page.evaluate(() => Object.keys(localStorage).filter((k) => !k.endsWith(':probe')).sort());
    expect(keys).toEqual([STORAGE_KEY, LEARNER_STORAGE_KEY].sort());
  });
});

// ---------------------------------------------------------------------------
// A8 Feedback file exchange
// ---------------------------------------------------------------------------
test.describe('A8 feedback files', () => {
  test('buttons: trainer pair in the Trainer Cockpit, learner pair in the Student Portal (Q9)', async ({ page }) => {
    await openApp(page);
    await expect(page.locator('#btn-export-feedback')).toHaveText('Export Feedback for Learner');
    await expect(page.locator('#btn-import-practice')).toHaveText('Import Practice File');
    await expect(page.locator('#exchange-status')).toHaveText('Not imported yet');
    await page.locator('#btn-role-student').click();
    await expect(page.locator('#btn-import-feedback')).toHaveText('Import Feedback');
    await expect(page.locator('#btn-export-practice')).toHaveText('Export Practice File');
    await expect(page.locator('#btn-export-feedback')).toHaveCount(0);
  });

  test('exchange between two different browsers: trainer (Chrome) → learner (Edge) → trainer', async ({ page, browserName }, testInfo) => {
    test.skip(testInfo.project.name !== 'chrome', 'Runs once: Chrome for the trainer, Edge for the learner.');
    test.setTimeout(120000);

    // --- Trainer, in Chrome ---
    await openApp(page, { at: JUST_AFTER_MIDNIGHT });
    await page.fill('#goal-audience', 'London-based CFO');
    await page.fill('#goal-action', 'Explain quarterly variances');
    await page.locator('#tool-focus-breakAway').click();
    await goToStage(page, 3);
    await page.locator('#btn-self-repaired').click(); // adds a delayed check + a note
    await page.fill('#input-note-text', 'Great progress on hedging.');
    await page.locator('button', { hasText: 'Save Entry' }).click();
    const feedback = await exportFile(page, '#btn-export-feedback');
    expect(feedback.name).toBe('feedback-for-learner_2026-11-24.json');
    const fileJson = JSON.parse(readFileSync(feedback.path, 'utf8'));
    expect(fileJson.format).toBe('sla-cockpit-feedback');

    // --- Learner, in Edge (a different browser, so nothing is shared) ---
    const edge = await chromium.launch({ channel: 'msedge' });
    const learnerContext = await edge.newContext({ timezoneId: 'Europe/Paris', locale: 'fr-FR', viewport: { width: 1280, height: 900 } });
    const learner = await learnerContext.newPage();
    const learnerErrors = [];
    learner.on('pageerror', (e) => learnerErrors.push(e.message));
    learner.on('console', (m) => { if (m.type() === 'error') learnerErrors.push(m.text()); });
    await openApp(learner, { url: LEARNER_URL, at: JUST_AFTER_MIDNIGHT });

    // The learner's own work before importing
    await learner.fill('#input-selfeval-text', 'I rushed the bridge question.');
    await learner.locator('#btn-save-selfeval').click();
    await learner.fill('#input-audit-situation', 'Client lunch');
    await learner.fill('#input-audit-said', 'Explain our new pricing.');
    await learner.locator('#btn-add-audit').click();
    await learner.fill('#input-island-title', 'My pricing island');
    await learner.fill('#input-island-tier1', 'Our pricing changed in January. It now includes support.');
    await learner.fill('#input-island-bridge', 'How do you budget for support?');
    await learner.locator('button', { hasText: 'Save Island' }).click();

    await importFile(learner, '#btn-import-feedback', feedback.path);
    await expect(learner.locator('#import-review')).toBeVisible();
    await expect(learner.locator('#import-review-heading')).toHaveText('Review before importing');
    expect(await reviewLines(learner)).toEqual([
      'Program goal: will be replaced',
      'Notes: 4 new',
      'Islands: 3 new',
      'Delayed checks: 3 new',
      'Error counts: will be updated',
      'Session focus tools: Break Away',
      'Level and track: B2 · 20h Standard · 6.0h completed'
    ]);
    await learner.locator('#btn-apply-import').click();
    await expect(learner.locator('#exchange-notice')).toHaveText('Feedback imported. Your own work was kept.');
    await expect(learner.locator('#exchange-status')).toHaveText('Last feedback imported: Nov 24, 2026');
    await expect(learner.locator('#learner-welcome')).toBeHidden();

    // The trainer's items arrived…
    await expect(learner.locator('#program-goal')).toContainText('London-based CFO');
    await expect(learner.locator('#program-goal textarea')).toHaveCount(0);
    await expect(learner.locator('#diagnostic-notes-body')).toContainText('Great progress on hedging.');
    await expect(learner.locator('#delayed-queue-body')).toContainText('Delivery options brief (changed prompt, new listener)');
    await expect(learner.locator('#tool-breakAway')).toContainText('★ Session focus');
    await expect(learner.locator('#kpi-track-sub')).toContainText('6.0h / 20h');
    // …and nothing of the learner's own was deleted
    await expect(learner.locator('#diagnostic-notes-body')).toContainText('I rushed the bridge question.');
    await expect(learner.locator('#island-list')).toContainText('My pricing island');
    await expect(learner.locator('#island-count-tag')).toHaveText('4 Islands');
    await expect(learner.locator('#life-audit-list')).toContainText('Client lunch');

    // Importing the same file again adds nothing
    await importFile(learner, '#btn-import-feedback', feedback.path);
    expect(await reviewLines(learner)).toEqual(['Nothing new in this file.']);
    await learner.locator('#btn-cancel-import').click();
    await expect(learner.locator('#import-review')).toBeHidden();
    await expect(learner.locator('#diagnostic-notes-body tr')).toHaveCount(5);

    // Learner practice, then the practice file
    await learner.locator('#routine-day-1').check();
    await learner.locator('#tool-practiced-baiting').check();
    const practice = await exportFile(learner, '#btn-export-practice');
    expect(practice.name).toBe('practice-file_2026-11-24.json');
    await learner.reload();
    await expect(learner.locator('#exchange-status')).toHaveText('Last feedback imported: Nov 24, 2026');
    expect(learnerErrors).toEqual([]);
    await edge.close();

    // --- Back to the trainer, in Chrome ---
    await importFile(page, '#btn-import-practice', practice.path);
    expect(await reviewLines(page)).toEqual([
      'Island drafts: 1 new',
      'Life Audit: 1 new entry',
      'Self-evaluation notes: 1 new',
      'Weekly routine: 1 / 5 days done (week started Nov 24)',
      'Practiced this week: Baiting'
    ]);
    await expect(page.locator('#btn-apply-import')).toHaveText('Apply Practice File');
    await page.locator('#btn-apply-import').click();
    await expect(page.locator('#exchange-notice')).toHaveText("Practice file imported. The learner's islands are marked Draft for you to verify.");
    await expect(page.locator('#exchange-status')).toHaveText('Last practice file imported: Nov 24, 2026');
    const draft = page.locator('#island-list .island-card').first();
    await expect(draft).toContainText('My pricing island');
    await expect(draft).toContainText('Draft');
    await expect(page.locator('#diagnostic-notes-body')).toContainText('I rushed the bridge question.');
    await expect(page.locator('#life-audit-list')).toContainText('Client lunch');
    await expect(page.locator('#tool-baiting')).toContainText('✓ Practiced this week');
    await page.reload();
    await expect(page.locator('#island-list .island-card').first()).toContainText('My pricing island');
  });

  test('a wrong or damaged file is refused with a clear message', async ({ page, context }) => {
    // A practice file is not a feedback file
    const practiceLike = { name: 'practice.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ format: 'sla-cockpit-practice', version: 1, data: {} })) };
    const garbage = { name: 'notes.json', mimeType: 'application/json', buffer: Buffer.from('this is not json') };
    const feedbackLike = { name: 'feedback.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ format: 'sla-cockpit-feedback', version: 1, data: {} })) };

    await openApp(page, { url: LEARNER_URL });
    await importFile(page, '#btn-import-feedback', practiceLike);
    await expect(page.locator('#exchange-notice')).toHaveText("This file can't be imported here. Please choose a feedback file exported from the Trainer Cockpit.");
    await expect(page.locator('#import-review')).toBeHidden();
    await importFile(page, '#btn-import-feedback', garbage);
    await expect(page.locator('#exchange-notice')).toHaveText("This file can't be imported here. Please choose a feedback file exported from the Trainer Cockpit.");

    const trainer = await context.newPage();
    await openApp(trainer);
    await importFile(trainer, '#btn-import-practice', feedbackLike);
    await expect(trainer.locator('#exchange-notice')).toHaveText("This file can't be imported here. Please choose a practice file exported from the Student Portal.");
    await expect(trainer.locator('#exchange-status')).toHaveText('Not imported yet');
  });

  test('exchange buttons and review buttons meet the 44-pixel touch target', async ({ page }) => {
    await openApp(page);
    for (const id of ['#btn-export-feedback', '#btn-import-practice']) {
      expect((await page.locator(id).boundingBox()).height, id).toBeGreaterThanOrEqual(44);
    }
  });
});
