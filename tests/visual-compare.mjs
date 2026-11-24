// Visual comparison, section by section: original.html (online: fonts, icons and
// charts from the web) versus dist/index.html (offline: everything built in),
// both frozen at the original's date, 22 Nov 2026. Parts added during the
// upgrade are hidden so the rest can be compared pixel by pixel.
// Module 03 is listed for information: it gained new parts in Phase 3.
// Writes screenshots to test-results/visual/. Run: node tests/visual-compare.mjs [student]
import { chromium } from '@playwright/test';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { APP_URL, ORIGINAL_URL } from './helpers.mjs';

const OUT = join(process.cwd(), 'test-results', 'visual');
mkdirSync(OUT, { recursive: true });
const FROZEN = new Date('2026-11-22T10:00:00+01:00');
const NEW_PARTS_HIDDEN = [
  '#program-goal', '#sec-intake', '[data-trainer-only]', '[data-student-only]',
  '#metronome-box', '#life-audit-card', '#tools-card', '.exchange-bar',
  '.recorder', '#speech-switch-row', '#upload-row', '#mask-reminder', '#session-length-group'
].join(', ') + ' { display: none !important; }';

const SECTIONS = [
  ['Header', 'header'],
  ['Control bar', '.control-bar'],
  ['Module links', '.jump-nav'],
  ['Summary figures', '.kpi-grid'],
  ['01 CAF Balancer', '#sec-caf'],
  ['02 Support Fading', '#sec-fading'],
  ['03 FSI Drills & Islands (changed in Phase 3)', '#sec-fsi'],
  ['04 Workplace Workbench', '#sec-workbench'],
  ['05 Pacing & Analytics', '#sec-pacing'],
  ['Footer', '.footer-dossier']
];

const scenario = process.argv[2] || 'default';
// --align: also hide module 03 in both files, so everything below it sits at the same
// height and can be compared without sub-pixel position differences.
const ALIGN = process.argv.includes('--align');
const setups = {
  default: null,
  student: async (page) => {
    await page.locator('#btn-role-student').click();
    await page.selectOption('#select-track', '35h');
    await page.locator('#btn-caf-complexity').click();
    await page.locator('#stage-btn-4').click();
    await page.locator('#btn-drill-trans').click();
    await page.locator('#btn-prag-hedged').click();
  }
};

async function shootSections(browser, url, name, { offline, hideNew }) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: 'Europe/Paris', offline });
  const page = await context.newPage();
  await page.clock.setFixedTime(FROZEN);
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(async () => { await document.fonts.ready; });
  await page.waitForFunction(() => document.querySelectorAll('svg.lucide').length >= 5);
  if (hideNew) await page.addStyleTag({ content: NEW_PARTS_HIDDEN });
  if (setups[scenario]) await setups[scenario](page);
  if (ALIGN) await page.addStyleTag({ content: '#sec-fsi { display: none !important; }' });
  await page.addStyleTag({ content: '*{animation:none!important;transition:none!important;caret-color:transparent!important}' });
  await page.waitForTimeout(800); // let chart animations settle
  const shots = {};
  for (const [label, selector] of SECTIONS) {
    if (ALIGN && selector === '#sec-fsi') continue;
    const buf = await page.locator(selector).first().screenshot({ animations: 'disabled' });
    writeFileSync(join(OUT, `${name}-${selector.replace(/[^a-z0-9]+/gi, '')}.png`), buf);
    shots[label] = PNG.sync.read(buf);
  }
  await context.close();
  return shots;
}

const browser = await chromium.launch({ channel: 'chrome' });
const before = await shootSections(browser, ORIGINAL_URL, 'original', { offline: false });
const after = await shootSections(browser, APP_URL, 'new', { offline: true, hideNew: true });
await browser.close();

console.log(`Scenario: ${scenario}${ALIGN ? ' (module 03 hidden in both)' : ''}`);
for (const [label] of SECTIONS) {
  const a = before[label];
  const b = after[label];
  if (!a || !b) continue;
  if (a.width !== b.width || a.height !== b.height) {
    console.log(`  ${label}: size differs (${a.width}x${a.height} → ${b.width}x${b.height})`);
    continue;
  }
  const changed = pixelmatch(a.data, b.data, null, a.width, a.height, { threshold: 0.1 });
  console.log(`  ${label}: ${changed === 0 ? 'identical' : `${changed} pixels differ`}`);
}
