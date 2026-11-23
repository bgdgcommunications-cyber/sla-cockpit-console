// Phase 3 checks: A4 Island Studio, A5 7 Tools, A6 Metronome, A7 Routine, A9 wording.
import { test, expect, openApp, JUST_AFTER_MIDNIGHT, STORAGE_KEY } from './helpers.mjs';

// ---------------------------------------------------------------------------
// A4 Language Island Studio
// ---------------------------------------------------------------------------
test.describe('A4 island studio', () => {
  test('Life Audit entry → Turn into Island → two tiers + bridge saves; an empty bridge is refused', async ({ page }) => {
    await openApp(page, { at: JUST_AFTER_MIDNIGHT });
    await expect(page.locator('#life-audit-list')).toHaveText('No Life Audit entries yet.');
    await page.fill('#input-audit-situation', 'Weekly supplier call');
    await page.fill('#input-audit-who', 'Logistics lead in Rotterdam');
    await page.fill('#input-audit-said', 'We need to move the delivery to Thursday because the customs papers are late.');
    await page.locator('#btn-add-audit').click();
    const entry = page.locator('#life-audit-list .island-card').first();
    await expect(entry).toContainText('2026-11-24');
    await expect(entry).toContainText('Weekly supplier call');
    await expect(entry).toContainText('Logistics lead in Rotterdam');
    await expect(page.locator('#input-audit-situation')).toHaveValue('');

    await entry.locator('button', { hasText: 'Turn into Island' }).click();
    await expect(page.locator('#input-island-title')).toHaveValue('Weekly supplier call');
    await expect(page.locator('#input-island-tier1')).toHaveValue('We need to move the delivery to Thursday because the customs papers are late.');
    await expect(page.locator('#input-island-tier1')).toBeFocused();
    await expect(page.locator('#island-form-msg')).toHaveText('Copied into the island builder: shape it into 3–5 sentences and add a bridge question.');

    await page.fill('#input-island-tier2', 'Last month the same delay happened. We split the shipment and the client was satisfied.');
    await expect(page.locator('#island-combined-preview')).toHaveText('We need to move the delivery to Thursday because the customs papers are late. Last month the same delay happened. We split the shipment and the client was satisfied.');
    await expect(page.locator('#island-sentence-count')).toHaveText('3 sentences');
    await expect(page.locator('#island-sentence-warning')).toBeHidden();

    // No bridge: a clear message asks for it, and nothing is saved
    await page.locator('button', { hasText: 'Save Island' }).click();
    await expect(page.locator('#island-form-msg')).toHaveText('Add an interlocutor bridge question. Every island should end by handing the conversation back to your listener.');
    await expect(page.locator('#input-island-bridge')).toBeFocused();
    await expect(page.locator('#island-count-tag')).toHaveText('3 Islands');

    await page.fill('#input-island-bridge', 'How do you handle customs delays on your side?');
    await page.locator('button', { hasText: 'Save Island' }).click();
    await expect(page.locator('#island-form-msg')).toHaveText('Island saved.');
    await expect(page.locator('#island-count-tag')).toHaveText('4 Islands');
    const island = page.locator('#island-list .island-card').first();
    await expect(island).toContainText('Weekly supplier call');
    await expect(island).toContainText('Last month the same delay happened.');
    await expect(island).toContainText('How do you handle customs delays on your side?');
    await expect(page.locator('#input-island-tier1')).toHaveValue('');

    // The new island works like the existing ones, and everything survives a reload
    await island.locator('button', { hasText: 'Practice Recall' }).click();
    await expect(island.locator('p')).toHaveClass(/island-text-hidden/);
    await page.reload();
    await expect(page.locator('#island-list .island-card').first()).toContainText('Weekly supplier call');
    await expect(page.locator('#life-audit-list .island-card').first()).toContainText('Weekly supplier call');

    await page.locator('#life-audit-list .island-card').first().locator('button', { hasText: 'Remove' }).click();
    await expect(page.locator('#life-audit-list')).toHaveText('No Life Audit entries yet.');
  });

  test('sentence guidance is a warning, never a block', async ({ page }) => {
    await openApp(page);
    await page.fill('#input-island-tier1', 'One. Two. Three. Four.');
    await page.fill('#input-island-tier2', 'Five. Six. Seven.');
    await expect(page.locator('#island-sentence-count')).toHaveText('7 sentences');
    await expect(page.locator('#island-sentence-warning')).toHaveText('This passage has 7 sentences. Islands work best with 3–5, so they stay automatic under pressure.');
    await page.fill('#input-island-title', 'Too long but allowed');
    await page.fill('#input-island-bridge', 'And you?');
    await page.locator('button', { hasText: 'Save Island' }).click();
    await expect(page.locator('#island-count-tag')).toHaveText('4 Islands');

    // Abbreviations and decimals are not sentence endings
    await page.fill('#input-island-tier1', 'We use tools, e.g. SAP, across 2.5 sites. It works well');
    await expect(page.locator('#island-sentence-count')).toHaveText('2 sentences');
    await expect(page.locator('#island-sentence-warning')).toHaveText('This passage has 2 sentences. Islands work best with 3–5, so they stay automatic under pressure.');
    await page.fill('#input-island-tier1', 'One. Two. Three. Four.');
    await page.fill('#input-island-tier2', '');
    await expect(page.locator('#island-sentence-warning')).toBeHidden();
  });

  test('old saved islands without tiers still show and work', async ({ page }) => {
    await openApp(page);
    await expect(page.locator('#island-list .island-card')).toHaveCount(3);
    await page.locator('#island-list .island-card').nth(2).locator('button', { hasText: 'Verify' }).click();
    await expect(page.locator('#kpi-islands-val')).toHaveText('3 Islands (3 verified)');
  });
});

// ---------------------------------------------------------------------------
// A5 The 7 Communication Tools
// ---------------------------------------------------------------------------
test.describe('A5 communication tools', () => {
  test('trainer stars focus tools; learner ticks practiced; both survive reopening', async ({ page, context }) => {
    await openApp(page);
    const cards = page.locator('#tools-grid .tool-card');
    await expect(cards).toHaveCount(7);
    await expect(cards.nth(1)).toContainText('Shift Gears');
    await expect(cards.nth(1)).toContainText('That raises an interesting parallel with our Q3 infrastructure...');
    await expect(cards.nth(0)).toContainText("That's a great question. It's exactly what we faced on our Lyon project last year.");

    // Several focus tools can be starred
    await page.locator('#tool-focus-breakAway').click();
    await page.locator('#tool-focus-sayWhat').click();
    await expect(page.locator('#tool-focus-breakAway')).toHaveText('★ Session focus');
    await expect(page.locator('#tool-focus-breakAway')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#tool-focus-sayWhat')).toBeFocused(); // focus stays on the button just clicked
    await expect(page.locator('#tool-breakAway')).toHaveClass(/is-focus/);
    await expect(page.locator('#tool-focus-simplify')).toHaveText('☆ Focus this session');

    // Learner view: starred tools show the badge; tick one as practiced
    await page.locator('#btn-role-student').click();
    await expect(page.locator('#tool-breakAway')).toContainText('★ Session focus');
    await expect(page.locator('#tool-sayWhat')).toContainText('★ Session focus');
    await expect(page.locator('#tool-simplify')).not.toContainText('Session focus');
    await expect(page.locator('#tool-focus-breakAway')).toHaveCount(0);
    await page.locator('#tool-practiced-baiting').check();

    // Close and reopen
    await page.close();
    const again = await context.newPage();
    await openApp(again);
    await expect(again.locator('#tool-practiced-baiting')).toBeChecked();
    await expect(again.locator('#tool-breakAway')).toContainText('★ Session focus');
    await again.locator('#btn-role-trainer').click();
    await expect(again.locator('#tool-baiting')).toContainText('✓ Practiced this week');
    await expect(again.locator('#tool-focus-sayWhat')).toHaveText('★ Session focus');
  });
});

// ---------------------------------------------------------------------------
// A6 Metronome
// ---------------------------------------------------------------------------
test.describe('A6 metronome', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.__tones = 0;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const original = Ctx.prototype.createOscillator;
      Ctx.prototype.createOscillator = function () { window.__tones += 1; return original.call(this); };
    });
  });

  async function recordBeats(page, ms) {
    await page.evaluate(() => {
      window.__beats = [];
      const dot = document.getElementById('metronome-dot');
      window.__beatObserver = new MutationObserver(() => {
        if (dot.classList.contains('is-beat')) window.__beats.push(performance.now());
      });
      window.__beatObserver.observe(dot, { attributes: true, attributeFilter: ['class'] });
    });
    await page.locator('#btn-metronome').click();
    await page.waitForTimeout(ms);
    await page.locator('#btn-metronome').click();
    return page.evaluate(() => { window.__beatObserver.disconnect(); return window.__beats; });
  }

  const gaps = (beats) => beats.slice(1).map((t, i) => t - beats[i]);
  const average = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

  test('60 bpm: one beat per second, with sound and pulse in time', async ({ page }) => {
    await openApp(page);
    const hasAudio = await page.evaluate(() => !!(window.AudioContext || window.webkitAudioContext));
    await expect(page.locator('#val-bpm')).toHaveText('60 bpm');
    const beats = await recordBeats(page, 4300);
    expect(beats.length).toBeGreaterThanOrEqual(4);
    expect(beats.length).toBeLessThanOrEqual(6);
    const g = gaps(beats);
    expect(average(g)).toBeGreaterThan(970);
    expect(average(g)).toBeLessThan(1030);
    for (const gap of g) expect(Math.abs(gap - 1000)).toBeLessThan(150);
    if (hasAudio) expect(await page.evaluate(() => window.__tones)).toBe(beats.length); // one click per pulse
    await expect(page.locator('#btn-metronome')).toHaveText('Start');
  });

  test('speed slider and sound switch work and are remembered', async ({ page }) => {
    await openApp(page);
    await page.locator('#slider-bpm').fill('120');
    await expect(page.locator('#val-bpm')).toHaveText('120 bpm');
    await page.locator('#btn-metronome-sound').click();
    await expect(page.locator('#btn-metronome-sound')).toHaveText('Sound: Off');
    const beats = await recordBeats(page, 2300);
    expect(average(gaps(beats))).toBeGreaterThan(470);
    expect(average(gaps(beats))).toBeLessThan(530);
    expect(await page.evaluate(() => window.__tones)).toBe(0); // sound off: pulse only
    await page.reload();
    await expect(page.locator('#val-bpm')).toHaveText('120 bpm');
    await expect(page.locator('#slider-bpm')).toHaveValue('120');
    await expect(page.locator('#btn-metronome-sound')).toHaveText('Sound: Off');
  });

  test('range is 40–160 bpm', async ({ page }) => {
    await openApp(page);
    await expect(page.locator('#slider-bpm')).toHaveAttribute('min', '40');
    await expect(page.locator('#slider-bpm')).toHaveAttribute('max', '160');
  });
});

// ---------------------------------------------------------------------------
// A7 Weekly routine
// ---------------------------------------------------------------------------
test.describe('A7 weekly routine', () => {
  test('Student Portal only; ticks survive reopening; Start New Week clears them and the tool ticks', async ({ page }) => {
    await openApp(page, { at: JUST_AFTER_MIDNIGHT });
    await expect(page.locator('#routine-card')).toBeHidden(); // not in the Trainer Cockpit
    await page.locator('#btn-role-student').click();
    const card = page.locator('#routine-card');
    await expect(card).toBeVisible();
    await expect(card.locator('#routine-heading')).toHaveText("This Week's Practice Routine");
    await expect(page.locator('#routine-week')).toHaveText('Week started Nov 24');
    await expect(page.locator('#routine-progress')).toHaveText('0 / 5 days done');
    await expect(card.locator('.routine-day')).toHaveCount(5);
    await expect(card.locator('.routine-day').nth(0)).toContainText("Day 1 · After your session: Review your trainer's notes and tagged errors.");

    await page.locator('#routine-day-1').check();
    await page.locator('#routine-day-3').check();
    await expect(page.locator('#routine-progress')).toHaveText('2 / 5 days done');
    await page.locator('#tool-practiced-simplify').check();

    await page.reload();
    await expect(page.locator('#routine-day-1')).toBeChecked();
    await expect(page.locator('#routine-day-3')).toBeChecked();
    await expect(page.locator('#routine-day-2')).not.toBeChecked();
    await expect(page.locator('#routine-progress')).toHaveText('2 / 5 days done');

    // A new week, three days later
    await page.clock.setFixedTime(new Date('2026-11-27T09:00:00+01:00'));
    await page.locator('#btn-new-week').click();
    await expect(page.locator('#routine-progress')).toHaveText('0 / 5 days done');
    await expect(page.locator('#routine-day-1')).not.toBeChecked();
    await expect(page.locator('#routine-week')).toHaveText('Week started Nov 27');
    await expect(page.locator('#tool-practiced-simplify')).not.toBeChecked();
  });

  test('each day links to its module', async ({ page }) => {
    await openApp(page);
    await page.locator('#btn-role-student').click();
    await page.locator('#routine-card a', { hasText: 'Go to 04 70/30 Workplace Workbench' }).first().click();
    await expect(page).toHaveURL(/#sec-workbench$/);
    await page.locator('#routine-card a', { hasText: 'Go to 05 Pacing & Analytics' }).click();
    await expect(page).toHaveURL(/#sec-pacing$/);
  });

  test('tick boxes and links meet the 44-pixel touch target', async ({ page }) => {
    await openApp(page);
    await page.locator('#btn-role-student').click();
    for (const sel of ['#routine-card .check-row >> nth=0', '#routine-card .jump-link >> nth=0', '#tools-grid .check-row >> nth=0', '#btn-new-week']) {
      const box = await page.locator(sel).boundingBox();
      expect(box.height, sel).toBeGreaterThanOrEqual(44);
    }
  });
});

// ---------------------------------------------------------------------------
// A9 wording, and saved data from earlier phases
// ---------------------------------------------------------------------------
test('A9: the Student Portal guidance says "Practice Recall", like the button', async ({ page }) => {
  await openApp(page);
  await page.locator('#btn-role-student').click();
  await expect(page.locator('#role-lens-fsi')).toContainText('use "Practice Recall" to rehearse your Language Islands from memory.');
  await expect(page.locator('#role-lens-fsi')).not.toContainText('Hide Passage');
  await expect(page.locator('.island-card button', { hasText: 'Practice Recall' }).first()).toBeVisible();
});

test('saved data from Phase 2 (no Life Audit, tools, routine or metronome) still loads', async ({ page }) => {
  await openApp(page);
  await page.locator('#btn-caf-complexity').click();
  await page.evaluate((key) => {
    const s = JSON.parse(localStorage.getItem(key));
    delete s.lifeAudit; delete s.toolFocus; delete s.toolPracticed; delete s.routine; delete s.metronome; s.schemaVersion = 2;
    localStorage.setItem(key, JSON.stringify(s));
  }, STORAGE_KEY);
  await page.reload();
  await expect(page.locator('#btn-caf-complexity')).toHaveClass(/is-active/);
  await expect(page.locator('#life-audit-list')).toHaveText('No Life Audit entries yet.');
  await expect(page.locator('#val-bpm')).toHaveText('60 bpm');
  await expect(page.locator('#tool-focus-baiting')).toHaveText('☆ Focus this session');
});
