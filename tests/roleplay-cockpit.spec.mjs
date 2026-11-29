// Cockpit checks for Roleplay Practice results: Import Roleplay Results and the
// Completed Roleplays list (Trainer Cockpit), and the Student Portal button.
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, expect, openApp, savedState, LEARNER_URL } from './helpers.mjs';

const RESULTS = {
  format: 'roleplay-practice-results',
  version: 1,
  exportedOn: '2026-11-28',
  data: {
    id: 'rp-test-0001',
    completedOn: '2026-11-28',
    level: 'B1',
    scenario: {
      title: 'Late delivery call',
      setting: 'You call a client whose order is two weeks late.',
      characterName: 'Dana Brooks',
      characterRole: 'purchasing manager',
      characterStyle: 'Polite but firm.',
      learnerRole: 'You are an account manager.',
      goal: 'Agree on a new delivery date.',
      openingLine: 'Hi, thanks for calling.',
      usefulPhrases: ["I'm afraid…"],
      successSignals: ['A new date is agreed.']
    },
    messages: [
      { role: 'character', text: 'Hi, thanks for calling.', opening: true },
      { role: 'learner', text: 'I call about your order' },
      { role: 'character', text: 'Is there any news?', simpler: true },
      { role: 'character', text: 'Thanks, goodbye.' }
    ],
    feedback: {
      summary: 'You stayed polite and clearly explained the delay.',
      strengths: ['You apologized clearly.'],
      canDo: [{ scale: 'Goal-oriented online transactions and collaboration', statement: 'You can explain a problem.' }],
      priorities: [{ learnerSaid: 'I call about your order', betterVersion: "I'm calling about your order", why: 'Use -ing for now.' }],
      nextStep: 'Offer two options next time.',
      trainerNote: 'Present simple for ongoing actions (L1 transfer).'
    }
  }
};

const dir = mkdtempSync(join(tmpdir(), 'roleplay-results-'));
function fileWith(name, content) {
  const path = join(dir, name);
  writeFileSync(path, typeof content === 'string' ? content : JSON.stringify(content));
  return path;
}

async function importRoleplay(page, path) {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('#btn-import-roleplay').click()]);
  await chooser.setFiles(path);
}

test('Trainer Cockpit: import a results file and read it in Completed Roleplays', async ({ page }) => {
  await openApp(page);
  await expect(page.locator('#btn-import-roleplay')).toHaveText('Import Roleplay Results');
  await expect(page.locator('#roleplay-results')).toBeHidden(); // nothing imported yet

  await importRoleplay(page, fileWith('ok.json', RESULTS));
  await expect(page.locator('#exchange-notice')).toHaveText('Roleplay imported: Late delivery call.');
  const section = page.locator('#roleplay-results');
  await expect(section).toBeVisible();
  await expect(section.getByRole('heading', { name: 'Completed Roleplays' })).toBeVisible();
  const entry = section.locator('details.rr-entry');
  await expect(entry).toHaveCount(1);
  await expect(entry.locator('summary')).toContainText('Late delivery call');
  await expect(entry.locator('summary')).toContainText('CEFR B1');

  await entry.locator('summary').click();
  await expect(entry).toContainText('You stayed polite and clearly explained the delay.');
  await expect(entry.locator('.rr-table')).toContainText("I'm calling about your order");
  await expect(entry).toContainText('Trainer note (not shown to the learner)');
  await expect(entry).toContainText('Present simple for ongoing actions (L1 transfer).');
  await expect(entry.locator('.rr-transcript li')).toHaveCount(4);
  await expect(entry.locator('.rr-transcript li').nth(1)).toHaveText('Learner: I call about your order');
  await expect(entry.locator('.rr-transcript li').nth(2)).toHaveText('Dana Brooks (more simply): Is there any news?');

  // Saved, and still there after a reload.
  const state = await savedState(page);
  expect(state.roleplays).toHaveLength(1);
  expect(state.schemaVersion).toBe(7);
  await page.reload();
  await expect(page.locator('#roleplay-results details.rr-entry')).toHaveCount(1);

  // Only in the Trainer Cockpit view.
  await page.locator('#btn-role-student').click();
  await expect(page.locator('#roleplay-results')).toBeHidden();
  await expect(page.locator('#btn-import-roleplay')).toHaveCount(0);
});

test('the same roleplay is not imported twice, and other files are refused', async ({ page }) => {
  await openApp(page);
  await importRoleplay(page, fileWith('once.json', RESULTS));
  await expect(page.locator('#exchange-notice')).toHaveText('Roleplay imported: Late delivery call.');
  await importRoleplay(page, fileWith('twice.json', RESULTS));
  await expect(page.locator('#exchange-notice')).toHaveText('This roleplay is already in Completed Roleplays.');
  await expect(page.locator('#roleplay-results details.rr-entry')).toHaveCount(1);

  const wrong = "This file can't be imported here. Please choose a results file downloaded from Roleplay Practice.";
  await importRoleplay(page, fileWith('practice.json', { format: 'sla-cockpit-practice', version: 1, data: {} }));
  await expect(page.locator('#exchange-notice')).toHaveText(wrong);
  await importRoleplay(page, fileWith('broken.json', '{ not json'));
  await expect(page.locator('#exchange-notice')).toHaveText(wrong);
  const noFeedback = JSON.parse(JSON.stringify(RESULTS));
  noFeedback.data.id = 'rp-test-0002';
  noFeedback.data.feedback = {};
  await importRoleplay(page, fileWith('nofeedback.json', noFeedback));
  await expect(page.locator('#exchange-notice')).toHaveText(wrong);
});

test('text in a results file is shown as text, never run as code', async ({ page }) => {
  await openApp(page);
  const risky = JSON.parse(JSON.stringify(RESULTS));
  risky.data.scenario.title = '<img src=x onerror="window.hacked=1">Call';
  risky.data.feedback.summary = '<b onmouseover="window.hacked=1">Summary</b>';
  await importRoleplay(page, fileWith('risky.json', risky));
  const entry = page.locator('#roleplay-results details.rr-entry');
  await entry.locator('summary').click();
  await expect(entry.locator('.rr-title')).toHaveText('<img src=x onerror="window.hacked=1">Call');
  await expect(entry).toContainText('<b onmouseover="window.hacked=1">Summary</b>');
  expect(await page.evaluate(() => window.hacked)).toBeUndefined();
});

test('Remove asks for a second click', async ({ page }) => {
  await openApp(page);
  await importRoleplay(page, fileWith('remove.json', RESULTS));
  const entry = page.locator('#roleplay-results details.rr-entry');
  await entry.locator('summary').click();
  await entry.getByRole('button', { name: 'Remove' }).click();
  await expect(entry.getByRole('button', { name: 'Confirm Remove' })).toBeVisible();
  await expect(entry).toHaveCount(1);
  await entry.getByRole('button', { name: 'Confirm Remove' }).click();
  await expect(page.locator('#roleplay-results details.rr-entry')).toHaveCount(0);
  await expect(page.locator('#roleplay-results')).toBeHidden();
  expect((await savedState(page)).roleplays).toEqual([]);
});

test('learner edition: no roleplay import; Practice a Roleplay opens the live app at the learner\'s level', async ({ page }) => {
  await openApp(page, { url: LEARNER_URL });
  await expect(page.locator('#btn-import-roleplay')).toHaveCount(0);
  await expect(page.locator('#roleplay-results')).toHaveCount(0);
  await expect(page.locator('#btn-export-practice')).toBeVisible();
  // Fix 7 (November 29, 2026): the demo's address is set, so the button appears.
  await expect(page.locator('#btn-practice-roleplay')).toHaveText('Practice a Roleplay');
  // Not clicked here: the tests never open outside websites. The link it would open:
  const link = await page.evaluate(() => roleplayAppLink());
  expect(link).toMatch(/^https:\/\/roleplay-practice-demo\.netlify\.app\/#level=(B1|B2|C1)$/);
  // Levels the app doesn't offer open at the nearest one.
  expect(await page.evaluate(() => { appState.cefr = 'A2'; return roleplayAppLink(); })).toMatch(/#level=B1$/);
  expect(await page.evaluate(() => { appState.cefr = 'C2'; return roleplayAppLink(); })).toMatch(/#level=C1$/);
});

test('"New learner (blank)" clears completed roleplays; a sample profile keeps them', async ({ page }) => {
  await openApp(page);
  await importRoleplay(page, fileWith('keep.json', RESULTS));
  await expect(page.locator('#roleplay-results details.rr-entry')).toHaveCount(1);

  await page.selectOption('#select-preset', 'law');
  await page.locator('#btn-preset-confirm').click();
  await expect(page.locator('#roleplay-results details.rr-entry')).toHaveCount(1);

  await page.selectOption('#select-preset', 'blank');
  await expect(page.locator('#preset-confirm-text')).toContainText('recordings and completed roleplays in this file.');
  await page.locator('#btn-preset-confirm').click();
  await expect(page.locator('#roleplay-results')).toBeHidden();
  expect((await savedState(page)).roleplays).toEqual([]);
});
