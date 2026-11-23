// Visual comparison: original.html (online, fonts/icons/charts from the web)
// versus dist/index.html (offline, everything built in), both frozen at the
// original's date, 22 Nov 2026. Writes screenshots and a difference image to
// test-results/visual/. Run: node tests/visual-compare.mjs
import { chromium } from '@playwright/test';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { APP_URL, ORIGINAL_URL } from './helpers.mjs';

const OUT = join(process.cwd(), 'test-results', 'visual');
mkdirSync(OUT, { recursive: true });
const FROZEN = new Date('2026-11-22T10:00:00+01:00');
// Parts added after the original (Program Goal card, module 00) are hidden so the rest can be compared pixel by pixel.
const NEW_PARTS_HIDDEN = '#program-goal, #sec-intake, [data-trainer-only] { display: none !important; }';

async function shoot(browser, url, name, { offline, setup, hideNew }) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: 'Europe/Paris', offline });
  const page = await context.newPage();
  await page.clock.setFixedTime(FROZEN);
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(async () => { await document.fonts.ready; });
  await page.waitForFunction(() => document.querySelectorAll('svg.lucide').length >= 5);
  if (hideNew) await page.addStyleTag({ content: NEW_PARTS_HIDDEN });
  if (setup) await setup(page);
  await page.addStyleTag({ content: '*{animation:none!important;transition:none!important;caret-color:transparent!important}' });
  await page.waitForTimeout(800); // let chart animations settle
  const buf = await page.screenshot({ fullPage: true, animations: 'disabled' });
  writeFileSync(join(OUT, `${name}.png`), buf);
  await context.close();
  return PNG.sync.read(buf);
}

// Scenario 2 (node tests/visual-compare.mjs student): other screens and modes.
const scenario = process.argv[2] || 'default';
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
const browser = await chromium.launch({ channel: 'chrome' });
const before = await shoot(browser, ORIGINAL_URL, 'original-online', { offline: false, setup: setups[scenario] });
const after = await shoot(browser, APP_URL, 'new-offline', { offline: true, setup: setups[scenario], hideNew: true });
await browser.close();

const width = Math.min(before.width, after.width);
const height = Math.min(before.height, after.height);
const crop = (img) => {
  const out = new PNG({ width, height });
  PNG.bitblt(img, out, 0, 0, width, height, 0, 0);
  return out;
};
const diff = new PNG({ width, height });
const changed = pixelmatch(crop(before).data, crop(after).data, diff.data, width, height, { threshold: 0.1 });
writeFileSync(join(OUT, 'difference.png'), PNG.sync.write(diff));

// Group the changed pixels into horizontal bands so it is easy to see where they are.
const rows = [];
for (let y = 0; y < height; y++) {
  let n = 0;
  for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4;
    if (diff.data[i] === 255 && diff.data[i + 1] === 0 && diff.data[i + 2] === 0) n++;
  }
  if (n) rows.push(y);
}
const bands = [];
for (const y of rows) {
  const last = bands[bands.length - 1];
  if (last && y - last[1] <= 12) last[1] = y; else bands.push([y, y]);
}
console.log(`Page size: original ${before.width}x${before.height}, new ${after.width}x${after.height}`);
console.log(`Changed pixels: ${changed} of ${width * height} (${((changed / (width * height)) * 100).toFixed(3)}%)`);
console.log(`Changed areas (pixel rows): ${bands.map(([a, b]) => `${a}-${b}`).join(', ') || 'none'}`);
