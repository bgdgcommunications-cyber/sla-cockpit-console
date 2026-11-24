// Phase 1 checks: 0.1 saving, 0.2 export, 0.3 real dates, 0.4 offline,
// plus the approved profile-switch confirmation and saving warning.
import { readFileSync } from 'node:fs';
import { test, expect, openApp, savedState, goToStage, JUST_AFTER_MIDNIGHT, STORAGE_KEY } from './helpers.mjs';

// ---------------------------------------------------------------------------
// 0.4 Works offline
// ---------------------------------------------------------------------------
test.describe('0.4 offline', () => {
  test('icons, charts and fonts all work with no internet connection', async ({ page, context }) => {
    await context.setOffline(true);
    await openApp(page);
    // Icons: the five icons used in the page are drawn
    for (const name of ['sliders-horizontal', 'user-check', 'download', 'plus', 'check-circle-2']) {
      await expect(page.locator(`svg.lucide-${name}`)).toHaveCount(1);
    }
    // Charts: both charts exist and have drawn data
    const charts = await page.evaluate(() => ['chart-cefr-trajectory', 'chart-l1-errors'].map((id) => {
      const c = window.Chart && window.Chart.getChart(id);
      return c ? c.data.datasets.length : 0;
    }));
    expect(charts).toEqual([3, 1]);
    // Fonts: the embedded fonts load
    const fonts = await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(['600 20px "Source Serif 4"', '400 16px "Plus Jakarta Sans"', '500 12px "Geist Mono"'].map((f) => document.fonts.load(f)));
      return ['600 20px "Source Serif 4"', '400 16px "Plus Jakarta Sans"', '500 12px "Geist Mono"'].map((f) => document.fonts.check(f));
    });
    expect(fonts).toEqual([true, true, true]);
    const loadedFamilies = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')));
    expect(new Set(loadedFamilies)).toEqual(new Set(['Source Serif 4', 'Plus Jakarta Sans', 'Geist Mono']));
  });
});

// ---------------------------------------------------------------------------
// 0.1 Save in this browser
// ---------------------------------------------------------------------------
test.describe('0.1 saving', () => {
  test('settings, notes and islands survive closing and reopening the tab', async ({ page, context }) => {
    await openApp(page);
    await page.selectOption('#select-cefr', 'C1');
    await page.selectOption('#select-track', '35h');
    await page.locator('#btn-caf-fluency').click();
    await page.locator('#slider-prep').fill('120');
    await page.fill('#input-note-text', 'Held a 90-second turn without L1 translation.');
    await page.locator('button', { hasText: 'Save Entry' }).click();
    await page.fill('#input-island-title', 'Saved island');
    await page.fill('#input-island-tier1', 'This island should still be here after reopening the file.');
    await page.fill('#input-island-bridge', 'Does your team see it too?');
    await page.locator('button', { hasText: 'Save Island' }).click();
    await page.locator('#btn-role-student').click();

    // "Close the tab, reopen the file"
    await page.close();
    const again = await context.newPage();
    await openApp(again);
    await expect(again.locator('#select-cefr')).toHaveValue('C1');
    await expect(again.locator('#select-track')).toHaveValue('35h');
    await expect(again.locator('#btn-caf-fluency')).toHaveClass(/is-active/);
    await expect(again.locator('#val-prep')).toHaveText('120s');
    await expect(again.locator('#diagnostic-notes-body')).toContainText('Held a 90-second turn without L1 translation.');
    await expect(again.locator('#island-list')).toContainText('Saved island');
    await expect(again.locator('#role-badge')).toHaveText('STUDENT PRACTICE PORTAL');
    await expect(again.locator('#storage-notice')).toBeHidden();
  });

  test('typing in the workplace text box is saved', async ({ page }) => {
    await openApp(page);
    await page.fill('#input-workplace-text', 'Hello team, I send you the deck.');
    await page.reload();
    await expect(page.locator('#input-workplace-text')).toHaveValue('Hello team, I send you the deck.');
  });

  test('data saved in the original format (or damaged) still loads', async ({ page }) => {
    await openApp(page);
    // Shape of the original app's state, with no version number, a missing
    // error count, a bad value and an unknown extra field.
    await page.evaluate((key) => localStorage.setItem(key, JSON.stringify({
      perspective: 'student', cefr: 'B1', track: '20h', presetKey: 'law', cafMode: 'complexity',
      prepSec: 90, novelty: 4, pressure: 1, selectedErrorTag: 'adverb',
      errorCounts: { h_elision: 7, rhythm: 5, adverb: 6 },
      fadingStage: 9, fsiDrill: 'expansion', islands: [{ id: 'isl-x', title: 'Old island', body: 'Old body text here.', bridge: 'Old bridge?', verified: true }],
      hiddenIslands: {}, industry: 'Law', workplaceDraft: 'Old draft', pragmaticTone: 'hedged', hoursDone: 4.5,
      delayedQueue: [{ id: 'dq-old', title: 'Old check', dueDate: '2026-11-29', status: 'Due in 7d', outcome: 'Pending' }],
      notes: [{ date: '2026-11-19', focus: 'Old focus', support: 'Coached Model Needed', text: 'Old note' }],
      somethingUnknown: true
    })), STORAGE_KEY);
    await page.reload();
    await expect(page.locator('#select-cefr')).toHaveValue('B1');
    await expect(page.locator('#select-preset')).toHaveValue('law');
    await expect(page.locator('#island-list')).toContainText('Old island');
    await expect(page.locator('#delayed-queue-body')).toContainText('Old check');
    await expect(page.locator('#diagnostic-notes-body')).toContainText('Old note');
    await expect(page.locator('#stage-btn-2')).toHaveClass(/is-current/); // bad stage 9 → default
    const state = await savedState(page);
    expect(state.schemaVersion).toBeUndefined(); // nothing rewritten until the user changes something
    await page.locator('#btn-caf-accuracy').click();
    const after = await savedState(page);
    expect(after.schemaVersion).toBe(6);
    expect(after.errorCounts.makedo).toBeGreaterThanOrEqual(0);

    // Unreadable saved data: the app starts from the sample profile instead of breaking
    await page.evaluate((key) => localStorage.setItem(key, '{not valid json'), STORAGE_KEY);
    await page.reload();
    await expect(page.locator('#select-preset')).toHaveValue('finance');
  });

  test('a browser that refuses to save shows the approved warning', async ({ page }) => {
    await page.addInitScript(() => {
      Storage.prototype.setItem = function () { throw new DOMException('Saving blocked', 'QuotaExceededError'); };
    });
    await openApp(page);
    await expect(page.locator('#storage-notice')).toBeVisible();
    await expect(page.locator('#storage-notice')).toHaveText('This browser is not saving your changes (for example, in a private window). Anything you enter will be lost when you close this tab. Use Export Dossier to keep a copy.');
    // The app still works
    await page.selectOption('#select-cefr', 'C1');
    await expect(page.locator('.tag', { hasText: 'CEFR C1' }).first()).toBeVisible();
  });

  test('two windows open at once do not overwrite each other', async ({ page, context }) => {
    await openApp(page);
    const second = await context.newPage();
    await openApp(second);
    await second.locator('#btn-role-student').click();
    // Window 1 (trainer) adds a note; window 2 (student) receives it and stays in student view
    await page.fill('#input-note-text', 'Note from the trainer window.');
    await page.locator('button', { hasText: 'Save Entry' }).click();
    await expect(second.locator('#diagnostic-notes-body')).toContainText('Note from the trainer window.');
    await expect(second.locator('#role-badge')).toHaveText('STUDENT PRACTICE PORTAL');
    await expect(page.locator('#role-badge')).toHaveText('TRAINER COACHING COCKPIT');
    // Window 2 then changes something; the trainer's note must survive
    await second.locator('#btn-caf-complexity').click();
    await page.reload();
    await expect(page.locator('#diagnostic-notes-body')).toContainText('Note from the trainer window.');
    await expect(page.locator('#btn-caf-complexity')).toHaveClass(/is-active/);
  });
});

// ---------------------------------------------------------------------------
// Profile switch confirmation (approved addition)
// ---------------------------------------------------------------------------
test.describe('profile switch confirmation', () => {
  test('Cancel keeps the current data; Load Profile replaces it', async ({ page }) => {
    await openApp(page);
    await page.fill('#input-note-text', 'My own note.');
    await page.locator('button', { hasText: 'Save Entry' }).click();

    await page.selectOption('#select-preset', 'law');
    const notice = page.locator('#preset-confirm');
    await expect(notice).toBeVisible();
    await expect(notice).toContainText('Loading this profile replaces the current program goal, intake, notes, islands and delayed checks with its sample data.');
    await expect(page.locator('#diagnostic-notes-body')).toContainText('My own note.');

    await page.locator('#btn-preset-cancel').click();
    await expect(notice).toBeHidden();
    await expect(page.locator('#select-preset')).toHaveValue('finance');
    await expect(page.locator('#diagnostic-notes-body')).toContainText('My own note.');

    await page.selectOption('#select-preset', 'law');
    await page.locator('#btn-preset-confirm').click();
    await expect(notice).toBeHidden();
    await expect(page.locator('#select-preset')).toHaveValue('law');
    await expect(page.locator('#select-cefr')).toHaveValue('B1');
    await expect(page.locator('#diagnostic-notes-body')).not.toContainText('My own note.');
    await expect(page.locator('#island-list')).toContainText('Liability Cap Position');
    await page.reload();
    await expect(page.locator('#select-preset')).toHaveValue('law');
  });

  test('confirmation buttons meet the 44-pixel touch target', async ({ page }) => {
    await openApp(page);
    await page.selectOption('#select-preset', 'architecture');
    for (const id of ['#btn-preset-confirm', '#btn-preset-cancel']) {
      const box = await page.locator(id).boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
  });
});

// ---------------------------------------------------------------------------
// 0.3 Real dates
// ---------------------------------------------------------------------------
test.describe('0.3 real dates', () => {
  test('header, notes and scheduling use today (Paris time, just after midnight)', async ({ page }) => {
    await openApp(page, { at: JUST_AFTER_MIDNIGHT }); // local date: Nov 24, 2026
    await expect(page.locator('#header-date-meta')).toHaveText('SESSION WORKBENCH · 24 NOV 2026');

    await page.fill('#input-note-text', 'Dated note.');
    await page.locator('button', { hasText: 'Save Entry' }).click();
    await expect(page.locator('#diagnostic-notes-body tr').first()).toContainText('2026-11-24');

    await goToStage(page, 4);
    await expect(page.locator('#select-dq-days option[value="7"]')).toHaveText('7 Days (Dec 01)');
    await expect(page.locator('#select-dq-days option[value="14"]')).toHaveText('14 Days (Dec 08)');
    await page.fill('#input-dq-title', 'Fourteen-day check');
    await page.locator('button', { hasText: /^Schedule$/ }).click();
    const firstRow = page.locator('#delayed-queue-body tr').first();
    await expect(firstRow).toContainText('Fourteen-day check');
    await expect(firstRow).toContainText('2026-12-08'); // exactly 14 days later, not one day early
    await expect(firstRow).toContainText('Due in 14 days');
    await expect(page.locator('#dq-form-msg')).toHaveText('Scheduled delayed parallel check for 2026-12-08.');

    await page.selectOption('#select-dq-days', '7');
    await page.fill('#input-dq-title', 'Seven-day check');
    await page.locator('button', { hasText: /^Schedule$/ }).click();
    await expect(page.locator('#delayed-queue-body tr').first()).toContainText('2026-12-01');

    await page.locator('button', { hasText: 'Queue 14-Day Check' }).click();
    await expect(page.locator('#workbench-action-msg')).toContainText('(2026-12-08)');
  });

  test('sample profile dates follow today, with the same spacing as the original', async ({ page }) => {
    await openApp(page, { at: JUST_AFTER_MIDNIGHT });
    const rows = page.locator('#delayed-queue-body tr');
    await expect(rows.nth(0)).toContainText('2026-12-03');
    await expect(rows.nth(0)).toContainText('Due in 9 days');
    await expect(rows.nth(1)).toContainText('2026-12-08');
    await expect(rows.nth(1)).toContainText('Due in 14 days');
    await expect(page.locator('#diagnostic-notes-body tr').nth(0)).toContainText('2026-11-20');
    await expect(page.locator('#diagnostic-notes-body tr').nth(1)).toContainText('2026-11-13');
  });

  test('status wording as the due date approaches and passes', async ({ page }) => {
    const day = (d) => new Date(`2026-12-${String(d).padStart(2, '0')}T09:00:00+01:00`);
    await openApp(page, { at: JUST_AFTER_MIDNIGHT });
    // Make one change so the state (with its dates) is saved; unsaved sample
    // profiles are re-dated to "today" every time they load.
    await page.locator('#btn-caf-fluency').click();
    // Claire's second sample check is due 2026-12-08
    const row = page.locator('#delayed-queue-body tr').nth(1);
    const expectations = [[3, 'Due in 5 days'], [7, 'Due in 1 day'], [8, 'Due today'], [9, 'Overdue by 1 day'], [10, 'Overdue by 2 days']];
    for (const [d, text] of expectations) {
      await page.clock.setFixedTime(day(d));
      await page.reload();
      await expect(row).toContainText(text);
    }
    // Pass / Re-teach still replace the status, as before
    await row.locator('button', { hasText: 'Pass' }).click();
    await expect(row).toContainText('Retained');
  });

  test('if the page stays open past midnight, the date updates when you come back', async ({ page }) => {
    await openApp(page, { at: new Date('2026-11-23T23:59:00+01:00') });
    await expect(page.locator('#header-date-meta')).toHaveText('SESSION WORKBENCH · 23 NOV 2026');
    await page.clock.setFixedTime(JUST_AFTER_MIDNIGHT);
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect(page.locator('#header-date-meta')).toHaveText('SESSION WORKBENCH · 24 NOV 2026');
  });

  test('with the real clock, the header shows today', async ({ page }) => {
    await openApp(page);
    const expected = await page.evaluate(() => {
      const d = new Date();
      return `SESSION WORKBENCH · ${String(d.getDate()).padStart(2, '0')} ${['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][d.getMonth()]} ${d.getFullYear()}`;
    });
    await expect(page.locator('#header-date-meta')).toHaveText(expected);
  });
});

// ---------------------------------------------------------------------------
// 0.2 Export Dossier
// ---------------------------------------------------------------------------
test.describe('0.2 export', () => {
  test('Export Dossier downloads a .txt file with the new sections', async ({ page }) => {
    await openApp(page, { at: JUST_AFTER_MIDNIGHT });
    await page.fill('#input-note-text', 'Exported note é à ç.');
    await page.locator('button', { hasText: 'Save Entry' }).click();
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.locator('button', { hasText: 'Export Dossier' }).click()
    ]);
    expect(download.suggestedFilename()).toBe('coaching_dossier_b2.txt');
    const text = readFileSync(await download.path(), 'utf8').replace(/^﻿/, '');
    const lines = text.split('\n');
    expect(lines[0]).toBe('ADULT PROFESSIONAL ENGLISH COACHING DOSSIER');
    expect(lines[1]).toBe('Date: 2026-11-24 | CEFR: B2 | Track: 20h | Hours: 6.0');
    expect(lines[2]).toBe('Profile: Claire M. · Corporate Finance');
    expect(text).toContain('--- PROGRAM GOAL (TOOL T1 NEEDS MATRIX) ---\nNot recorded yet.\n\n--- DIAGNOSTIC INTAKE SUMMARY ---\nNot recorded yet.\n\n--- DIAGNOSTIC ERROR COUNTS ---');
    expect(text).toContain('--- LANGUAGE ISLANDS (3) ---');
    expect(text).toContain('* 2026-12-03 | Reschedule Audit Sign-off (Variant B) | Pending');
    expect(text).toContain('* 2026-11-24 [Uncued Independent] Finance · ACCURACY: Exported note é à ç.');
  });
});

// ---------------------------------------------------------------------------
// Gemini Notebook compatibility (simulated: the real Notebook can't be automated)
// ---------------------------------------------------------------------------
test.describe('inside Gemini Notebook', () => {
  test('uses Gemini saving and Gemini download, never this browser', async ({ page }) => {
    await page.addInitScript(() => {
      window.__gemini = { saved: [], downloads: [], ready: 0 };
      window.notebookAppApi = {
        getAppState: async () => ({ perspective: 'trainer', cefr: 'C1', track: '35h', presetKey: 'architecture', industry: 'Architecture', hoursDone: 15, notes: [{ date: '2026-11-20', focus: 'From Gemini', support: '14-Day Delayed Pass', text: 'Saved inside Gemini.' }] }),
        setAppState: async (s) => { window.__gemini.saved.push(JSON.parse(JSON.stringify(s))); },
        triggerFileDownload: (o) => { window.__gemini.downloads.push(o); },
        notifyAppReady: () => { window.__gemini.ready += 1; }
      };
    });
    await openApp(page);
    await expect(page.locator('#select-cefr')).toHaveValue('C1');
    await expect(page.locator('#diagnostic-notes-body')).toContainText('Saved inside Gemini.');
    await page.selectOption('#select-track', '20h');
    let downloadEvents = 0;
    page.on('download', () => { downloadEvents += 1; });
    await page.locator('button', { hasText: 'Export Dossier' }).click();
    const g = await page.evaluate(() => window.__gemini);
    expect(g.ready).toBe(1);
    expect(g.saved.length).toBeGreaterThan(0);
    expect(g.saved.at(-1).track).toBe('20h');
    expect(g.downloads).toHaveLength(1);
    expect(g.downloads[0].filename).toBe('coaching_dossier_c1.txt');
    expect(g.downloads[0].content).toContain('--- PROGRAM GOAL (TOOL T1 NEEDS MATRIX) ---');
    expect(downloadEvents).toBe(0);
    expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBeNull();
    await expect(page.locator('#storage-notice')).toBeHidden();
  });
});
