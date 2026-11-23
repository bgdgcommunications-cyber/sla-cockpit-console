// Phase 5 checks: B1 voice recording, B2 speech-to-text self-check, B3 upload and masking.
import zlib from 'node:zlib';
import { test, expect, openApp, goToStage, JUST_AFTER_MIDNIGHT, LEARNER_URL } from './helpers.mjs';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const rec = (place) => `#rec-${place.replace(/[^a-z0-9]+/gi, '-')}`;

// A minimal real .docx (a ZIP with word/document.xml), built for the test.
function makeDocx(paragraphs) {
  const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'
    + paragraphs.map((p) => `<w:p><w:r><w:t xml:space="preserve">${p}</w:t></w:r></w:p>`).join('')
    + '</w:body></w:document>';
  const files = [['[Content_Types].xml', '<?xml version="1.0"?><Types/>'], ['word/document.xml', xml]];
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const [name, content] of files) {
    const raw = Buffer.from(content, 'utf8');
    const comp = zlib.deflateRawSync(raw);
    const crc = zlib.crc32(raw);
    const nameBuf = Buffer.from(name, 'utf8');
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(8, 8);
    local.writeUInt32LE(crc, 14); local.writeUInt32LE(comp.length, 18); local.writeUInt32LE(raw.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6); central.writeUInt16LE(8, 10);
    central.writeUInt32LE(crc, 16); central.writeUInt32LE(comp.length, 20); central.writeUInt32LE(raw.length, 24);
    central.writeUInt16LE(nameBuf.length, 28); central.writeUInt32LE(offset, 42);
    locals.push(local, nameBuf, comp);
    centrals.push(central, nameBuf);
    offset += local.length + nameBuf.length + comp.length;
  }
  const cd = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, end]);
}

async function upload(page, file) {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('#btn-upload-doc').click()]);
  await chooser.setFiles(file);
}

const txt = (name, text) => ({ name, mimeType: 'text/plain', buffer: Buffer.from(text, 'utf8') });

// ---------------------------------------------------------------------------
// B1 Voice recording (Chrome and Edge, with a simulated microphone)
// ---------------------------------------------------------------------------
test.describe('B1 voice recording', () => {
  test.beforeEach(async ({ browserName }) => {
    test.skip(browserName !== 'chromium', 'The simulated microphone is available in Chrome and Edge only; Safari is checked by hand.');
  });

  test('island: record, length vs 45s target, play, fillers, download, survives reload, delete', async ({ page }) => {
    await openApp(page, { at: JUST_AFTER_MIDNIGHT });
    const place = rec('island:isl-1');
    await page.locator(`${place}-record`).click();
    await expect(page.locator(`${place}-clock`)).toBeVisible(); // recording has really started
    await expect(page.locator(`${place}-clock`)).toContainText('Recording… 0:0');
    await page.waitForTimeout(1600);
    await page.locator(`${place}-stop`).click();
    await expect(page.locator(`${place}-length`)).toHaveText(/^Length 0:0[1-4] · Target 0:45$/);
    await expect(page.locator('.island-card').first()).toContainText('Recordings stay in this browser only. Use Download to send one to your trainer.');

    // Play, then stop playback
    await page.locator(`${place}-play`).click();
    await expect(page.locator(`${place}-play`)).toHaveText('Stop');
    await page.locator(`${place}-play`).click();
    await expect(page.locator(`${place}-play`)).toHaveText('Play');

    // Filler tally
    await page.locator(`${place}-euh`).click();
    await page.locator(`${place}-euh`).click();
    await page.locator(`${place}-hum`).click();
    await expect(page.locator(`${place}-fillers`)).toHaveText('euh: 2 · hum: 1');

    // Download
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator(`${place}-download`).click()]);
    expect(download.suggestedFilename()).toBe('island_q4-variance-margin-bridge_2026-11-24.webm');

    // Kept in this browser after a reload (with the filler count)
    await page.reload();
    await expect(page.locator(`${place}-length`)).toHaveText(/^Length 0:0[1-4] · Target 0:45$/);
    await expect(page.locator(`${place}-fillers`)).toHaveText('euh: 2 · hum: 1');
    await page.locator(`${place}-reset-count`).click();
    await expect(page.locator(`${place}-fillers`)).toHaveText('euh: 0 · hum: 0');

    // One recording per place: a new take replaces the old one
    await page.locator(`${place}-record`).click();
    await expect(page.locator(`${place}-clock`)).toBeVisible(); // recording has really started
    await page.waitForTimeout(3200);
    await page.locator(`${place}-stop`).click();
    await expect(page.locator(`${place}-length`)).toHaveText(/^Length 0:0[3-6] · Target 0:45$/);
    await expect(page.locator('.recorder[data-recorder="island:isl-1"]')).toHaveCount(1);

    // Delete needs a second click
    await page.locator(`${place}-delete`).click();
    await expect(page.locator(`${place}-delete`)).toHaveText('Confirm Delete');
    await page.locator(`${place}-delete`).click();
    await expect(page.locator(`${place}-play`)).toHaveCount(0);
    await page.reload();
    await expect(page.locator(`${place}-record`)).toBeVisible();
    await expect(page.locator(`${place}-play`)).toHaveCount(0);
  });

  test('fluency: "Start recording with the countdown" records and stops with the countdown', async ({ page }) => {
    await openApp(page);
    await page.locator('#btn-caf-fluency').click();
    const place = rec('fluency');
    await page.locator(`${place}-with-countdown`).check();
    // Shorten the countdown so the test doesn't wait a whole minute
    await page.evaluate(() => { fluencySecondsLeft = 2; fluencyTargetSec = 2; });
    await page.locator('#btn-fluency-toggle').click();
    await expect(page.locator(`${place}-clock`)).toBeVisible();
    await expect(page.locator(`${place}-length`)).toHaveText(/^Length 0:0[23] · Target 0:02( · 1 second over)?$/, { timeout: 8000 });
    await page.reload();
    await page.locator('#btn-caf-fluency').click();
    await expect(page.locator(`${place}-with-countdown`)).toBeChecked();
    await expect(page.locator(`${place}-play`)).toBeVisible();
  });

  test('Stage 2 changed task: recording against the 60-second target', async ({ page }) => {
    await openApp(page, { at: JUST_AFTER_MIDNIGHT });
    await goToStage(page, 2);
    const place = rec('changed-task');
    await page.locator(`${place}-record`).click();
    await expect(page.locator(`${place}-clock`)).toBeVisible(); // recording has really started
    await page.waitForTimeout(1200);
    await page.locator(`${place}-stop`).click();
    await expect(page.locator(`${place}-length`)).toHaveText(/^Length 0:0[1-4] · Target 1:00$/);
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator(`${place}-download`).click()]);
    expect(download.suggestedFilename()).toBe('changed-task_2026-11-24.webm');
  });

  test('over the target shows how many seconds over', async ({ page }) => {
    await openApp(page);
    await page.locator('#btn-caf-fluency').click();
    await page.evaluate(() => { fluencyTargetSec = 1; renderCafSection(); });
    const place = rec('fluency');
    await page.locator(`${place}-record`).click();
    await expect(page.locator(`${place}-clock`)).toBeVisible(); // recording has really started
    await page.waitForTimeout(3200);
    await page.locator(`${place}-stop`).click();
    await expect(page.locator(`${place}-length`)).toHaveText(/^Length 0:0[3-6] · Target 0:01 · [2-5] seconds over$/);
  });

  test('microphone blocked, or recording unavailable: clear messages', async ({ page, context }) => {
    await page.addInitScript(() => {
      navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('blocked', 'NotAllowedError'));
    });
    await openApp(page);
    const place = rec('island:isl-1');
    await page.locator(`${place}-record`).click();
    await expect(page.locator(`${place}-msg`)).toHaveText('Microphone access was blocked. Allow the microphone for this page in your browser settings, then try again.');

    const other = await context.newPage();
    await other.addInitScript(() => { delete window.MediaRecorder; });
    await openApp(other);
    await other.locator(`${place}-record`).click();
    await expect(other.locator(`${place}-msg`)).toHaveText("Recording isn't available here. Open the console in Chrome, Edge, Firefox or Safari, from a hosted page or a downloaded file.");
  });

  test('recordings are never put in the feedback file', async ({ page }) => {
    await openApp(page);
    const place = rec('island:isl-1');
    await page.locator(`${place}-record`).click();
    await expect(page.locator(`${place}-clock`)).toBeVisible(); // recording has really started
    await page.waitForTimeout(800);
    await page.locator(`${place}-stop`).click();
    await expect(page.locator(`${place}-play`)).toBeVisible();
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#btn-export-feedback').click()]);
    const { readFileSync } = await import('node:fs');
    const text = readFileSync(await download.path(), 'utf8');
    expect(text).not.toMatch(/blob|audio\/|recording/i);
    expect(text.length).toBeLessThan(20000);
  });
});

// ---------------------------------------------------------------------------
// B2 Speech-to-text self-check (with a simulated speech service)
// ---------------------------------------------------------------------------
test.describe('B2 speech-to-text self-check', () => {
  async function fakeSpeech(page, { asChrome = true } = {}) {
    await page.addInitScript((asChromeArg) => {
      if (asChromeArg) Object.defineProperty(navigator, 'userAgentData', { get: () => ({ brands: [{ brand: 'Google Chrome', version: '140' }] }) });
      window.__speech = { heard: '', error: null };
      class FakeRecognition {
        constructor() { window.__lastRecognition = this; }
        start() {
          setTimeout(() => {
            if (window.__speech.error) {
              if (this.onerror) this.onerror({ error: window.__speech.error });
            } else if (this.onresult) {
              const result = [{ transcript: window.__speech.heard }];
              result.isFinal = true;
              this.onresult({ resultIndex: 0, results: [result] });
            }
            if (this.onend) this.onend();
          }, 80);
        }
        stop() {}
      }
      window.SpeechRecognition = FakeRecognition;
      window.webkitSpeechRecognition = FakeRecognition;
    }, asChrome);
  }

  test('off by default; a notice before first use; Cancel keeps it off; Turn On shows the checks', async ({ page }) => {
    await fakeSpeech(page);
    await openApp(page);
    const sw = page.locator('#btn-speech-switch');
    await expect(sw).toHaveText('Speech-to-text self-check: Off');
    await expect(page.locator('button', { hasText: 'Check My Speech' })).toHaveCount(0);
    await sw.click();
    await expect(page.locator('#speech-notice')).toContainText('Before you turn this on: when you use the speech check, your browser sends your voice to its online speech service (Google for Chrome, Microsoft for Edge) to turn it into text. Nothing else leaves your computer. The result is a guide only, because recognition of accented speech varies.');
    await page.locator('#btn-speech-decline').click();
    await expect(sw).toHaveText('Speech-to-text self-check: Off');
    await sw.click();
    await page.locator('#btn-speech-accept').click();
    await expect(sw).toHaveText('Speech-to-text self-check: On');
    await expect(page.locator('.island-card button', { hasText: 'Check My Speech' })).toHaveCount(3);
    await expect(page.locator('#fsi-drill-stage button', { hasText: 'Check My Speech' })).toHaveCount(1);

    // Remembered; the notice is not shown again
    await page.reload();
    await expect(sw).toHaveText('Speech-to-text self-check: On');
    await sw.click();
    await expect(sw).toHaveText('Speech-to-text self-check: Off');
    await sw.click();
    await expect(page.locator('#speech-notice')).toHaveCount(0);
    await expect(sw).toHaveText('Speech-to-text self-check: On');
  });

  test('compares what was heard with the target: missing and extra words, no score', async ({ page }) => {
    await fakeSpeech(page);
    await openApp(page);
    await page.locator('#btn-speech-switch').click();
    await page.locator('#btn-speech-accept').click();

    // Transformation drill (B2): "We analyzed the budget carefully."
    await page.locator('#btn-drill-trans').click();
    await page.evaluate(() => { window.__speech.heard = 'we analyzed carefully the budget'; });
    await page.locator('#fsi-drill-stage button', { hasText: 'Check My Speech' }).click();
    const result = page.locator('#fsi-drill-stage .speech-result');
    await expect(result).toBeVisible();
    await expect(result).toContainText('What the browser heard:');
    await expect(result.locator('.speech-target .speech-missing')).toHaveText(['carefully.']);
    await expect(result.locator('.speech-heard .speech-extra')).toHaveText(['carefully']);
    await expect(result).toContainText('A guide only, not a pronunciation score.');
    expect(await page.evaluate(() => window.__lastRecognition.lang)).toBe('en-US');

    // Island: everything heard → nothing highlighted
    await page.evaluate(() => { window.__speech.heard = 'I oversee financial planning and variance analysis across three European business units. My team translates plant-level cost data into board-ready scenarios every month.'; });
    const island = page.locator('.island-card').nth(2);
    await island.locator('button', { hasText: 'Check My Speech' }).click();
    await expect(island.locator('.speech-result')).toBeVisible();
    await expect(island.locator('.speech-missing:not(.speech-legend *)')).toHaveCount(0);
    await expect(island.locator('.speech-heard .speech-extra')).toHaveCount(0);
  });

  test('clear messages when nothing is heard or the connection is down', async ({ page }) => {
    await fakeSpeech(page);
    await openApp(page);
    await page.locator('#btn-speech-switch').click();
    await page.locator('#btn-speech-accept').click();
    const island = page.locator('.island-card').first();
    await page.evaluate(() => { window.__speech.error = 'no-speech'; });
    await island.locator('button', { hasText: 'Check My Speech' }).click();
    await expect(island.locator('.speech-check')).toContainText("The speech check didn't hear anything. Check your microphone and try again.");
    await page.evaluate(() => { window.__speech.error = 'network'; });
    await island.locator('button', { hasText: 'Check My Speech' }).click();
    await expect(island.locator('.speech-check')).toContainText('The speech check needs an internet connection.');
  });

  test('hidden in browsers other than Chrome and Edge', async ({ page }) => {
    await fakeSpeech(page, { asChrome: false });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'userAgentData', { get: () => undefined });
      Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15' });
    });
    await openApp(page);
    await expect(page.locator('#speech-switch-row')).toBeHidden();
    await expect(page.locator('#btn-speech-switch')).toHaveCount(0);
  });
});

// ---------------------------------------------------------------------------
// B3 Upload and masking
// ---------------------------------------------------------------------------
test.describe('B3 upload and masking', () => {
  const SAMPLE = [
    'Hi Mark, please call Jean Dupont at +33 6 12 34 56 78 or our New York desk at (212) 555-0147.',
    'Email jean.dupont@acme-corp.fr or see https://intranet.acme-corp.fr/q4?id=7.',
    'Acme Corp closed Q4 2026 with €12.500.000 in revenue, up 15% (report dated 2026-11-23, meeting at 09:30, 23/11/2026).'
  ].join('\n');

  test('upload a .txt file into the empty box', async ({ page }) => {
    await openApp(page);
    await page.fill('#input-workplace-text', '');
    await upload(page, txt('email.txt', 'Hello team, I send you the deck since 2 weeks.'));
    await expect(page.locator('#input-workplace-text')).toHaveValue('Hello team, I send you the deck since 2 weeks.');
    await expect(page.locator('#workbench-analysis-output')).toContainText('Detected FR "depuis" time transfer');
    await page.reload();
    await expect(page.locator('#input-workplace-text')).toHaveValue('Hello team, I send you the deck since 2 weeks.');
  });

  test('asks before replacing text already in the box (Q14)', async ({ page }) => {
    await openApp(page);
    const before = await page.locator('#input-workplace-text').inputValue();
    await upload(page, txt('a.txt', 'New text from a file.'));
    await expect(page.locator('#upload-replace-confirm')).toContainText('Replace the text in the box with this document?');
    await page.locator('#btn-upload-cancel').click();
    await expect(page.locator('#input-workplace-text')).toHaveValue(before);
    await upload(page, txt('a.txt', 'New text from a file.'));
    await page.locator('#btn-upload-replace').click();
    await expect(page.locator('#input-workplace-text')).toHaveValue('New text from a file.');
    await expect(page.locator('#upload-replace-confirm')).toBeHidden();
  });

  test('reads a Word (.docx) file inside the browser', async ({ page }) => {
    await openApp(page);
    await page.fill('#input-workplace-text', '');
    await upload(page, { name: 'brief.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', buffer: makeDocx(['Dear Counsel,', 'We refuse your modification of Clause 8 — d’accord?']) });
    await expect(page.locator('#input-workplace-text')).toHaveValue('Dear Counsel,\nWe refuse your modification of Clause 8 — d’accord?');
  });

  test('PDFs and unreadable files are refused with clear messages', async ({ page }) => {
    await openApp(page);
    await upload(page, { name: 'contract.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7') });
    await expect(page.locator('#upload-msg')).toHaveText("PDF files aren't supported. Save the document as .docx or .txt, or copy and paste the text.");
    await upload(page, { name: 'broken.docx', mimeType: 'application/octet-stream', buffer: Buffer.from('not a zip file at all') });
    await expect(page.locator('#upload-msg')).toHaveText("This file couldn't be read. Please upload a .txt or .docx file, or paste the text.");
  });

  test('masking preview: emails, phones, links and listed names; figures and dates untouched; applies only after review', async ({ page }) => {
    await openApp(page);
    await page.fill('#input-workplace-text', SAMPLE);
    await expect(page.locator('#mask-reminder')).toHaveText('Check before sharing: masking finds emails, phone numbers, web links and the names you list. It can miss other details, such as figures, project names or addresses.');
    await page.locator('#btn-mask').click();
    await expect(page.locator('#masking-heading')).toHaveText('Masking Preview');
    await expect(page.locator('#masking-summary')).toHaveText('1 email, 2 phone numbers and 1 link will be replaced.');
    await page.fill('#input-mask-names', 'Acme Corp, Jean Dupont');
    await expect(page.locator('#masking-summary')).toHaveText('1 email, 2 phone numbers, 1 link and 2 names will be replaced.');
    await expect(page.locator('#masking-preview mark.mask-hit')).toHaveText(['[NAME 2]', '[PHONE]', '[PHONE]', '[EMAIL]', '[LINK]', '[NAME 1]']);
    await expect(page.locator('#input-workplace-text')).toHaveValue(SAMPLE); // not applied yet

    await page.locator('#btn-cancel-mask').click();
    await expect(page.locator('#masking-panel')).toBeHidden();
    await expect(page.locator('#input-workplace-text')).toHaveValue(SAMPLE);

    await page.locator('#btn-mask').click();
    await page.fill('#input-mask-names', 'Acme Corp, Jean Dupont');
    await page.locator('#btn-apply-mask').click();
    const expected = [
      'Hi Mark, please call [NAME 2] at [PHONE] or our New York desk at [PHONE].',
      'Email [EMAIL] or see [LINK].',
      '[NAME 1] closed Q4 2026 with €12.500.000 in revenue, up 15% (report dated 2026-11-23, meeting at 09:30, 23/11/2026).'
    ].join('\n');
    await expect(page.locator('#input-workplace-text')).toHaveValue(expected);
    await page.reload();
    await expect(page.locator('#input-workplace-text')).toHaveValue(expected);
    await expect(page.locator('#mask-reminder')).toBeVisible(); // the reminder stays
  });

  test('more phone formats, and nothing found', async ({ page }) => {
    await openApp(page);
    await page.fill('#input-workplace-text', 'Call 06 12 34 56 78, 06.12.34.56.78, 0612345678, +44 20 7946 0958 or 555-123-4567. Budget: 1 250 000 units, 2025-2026 plan, 140 basis points.');
    await page.locator('#btn-mask').click();
    await expect(page.locator('#masking-summary')).toHaveText('5 phone numbers will be replaced.');
    await page.fill('#input-workplace-text', 'Nothing sensitive here: Q4 margin up 9%.');
    await page.locator('#btn-mask').click();
    await expect(page.locator('#masking-summary')).toHaveText('No emails, phone numbers, links or listed names were found.');
  });

  test('available in the Student Portal and in the learner file (Q15)', async ({ page }) => {
    await openApp(page);
    await page.locator('#btn-role-student').click();
    await expect(page.locator('#btn-upload-doc')).toBeVisible();
    await expect(page.locator('#btn-mask')).toBeVisible();
    await openApp(page, { url: LEARNER_URL });
    await expect(page.locator('#btn-upload-doc')).toBeVisible();
    await expect(page.locator('#btn-mask')).toBeVisible();
    await expect(page.locator('#mask-reminder')).toBeVisible();
  });

  test('new buttons meet the 44-pixel touch target', async ({ page }) => {
    await openApp(page);
    for (const id of ['#btn-upload-doc', '#btn-mask', '#rec-island-isl-1-record']) {
      expect((await page.locator(id).boundingBox()).height, id).toBeGreaterThanOrEqual(44);
    }
  });
});
