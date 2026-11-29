#!/usr/bin/env node
// Build step for the Executive English SLA Cockpit & Coaching Console.
//
// Reads the editable source files in src/ and writes the finished,
// self-contained, single-file app to dist/index.html. The finished file
// needs no internet connection: fonts, icons and charts are packed inside it.
//
// src/index.html is the page skeleton. It contains marker lines that the
// build replaces:
//   <!-- @include styles.css -->   the full contents of src/styles.css
//   <!-- @fonts -->                the three fonts, embedded (SIL Open Font License)
//   <!-- @vendor lucide -->        the Lucide icons the app uses (ISC license)
//   <!-- @vendor chart.js -->      Chart.js (MIT license)
//
// Usage:  node build.mjs     (or: npm run build)
// Needs:  Node.js 18+ and `npm install` once, for the bundled libraries.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, basename, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = join(ROOT, 'src');
const DIST = join(ROOT, 'dist');
// Installed packages live in node_modules/ (run `npm install` once).
const packageDir = (name) => join(ROOT, 'node_modules', ...name.split('/'));
const packageVersion = (name) => JSON.parse(readFileSync(join(packageDir(name), 'package.json'), 'utf8')).version;

// ---------------------------------------------------------------------------
// Bundled libraries (versions pinned in package.json, same as the original CDN links)
// ---------------------------------------------------------------------------
const CHART_JS_FILE = join(packageDir('chart.js'), 'dist', 'chart.umd.min.js');
const LUCIDE_VERSION = packageVersion('lucide');
const CHART_JS_VERSION = packageVersion('chart.js');

// Fonts: same families and weights the original requested from Google Fonts.
// "latin" covers English and French; "latin-ext" covers IPA symbols and rarer accents.
const FONTS = [
  { family: 'Source Serif 4', pkg: '@fontsource-variable/source-serif-4', css: 'opsz.css', file: 'source-serif-4-latin-opsz-normal.woff2' },
  { family: 'Plus Jakarta Sans', pkg: '@fontsource-variable/plus-jakarta-sans', css: 'index.css', file: 'plus-jakarta-sans-latin-wght-normal.woff2' },
  { family: 'Plus Jakarta Sans', pkg: '@fontsource-variable/plus-jakarta-sans', css: 'index.css', file: 'plus-jakarta-sans-latin-ext-wght-normal.woff2' },
  { family: 'Geist Mono', pkg: '@fontsource-variable/geist-mono', css: 'index.css', file: 'geist-mono-latin-wght-normal.woff2' },
  { family: 'Geist Mono', pkg: '@fontsource-variable/geist-mono', css: 'index.css', file: 'geist-mono-latin-ext-wght-normal.woff2' }
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// A literal "</script" inside inlined JavaScript would end the <script>
// element early, so escape it (the escaped form means the same thing to JS).
function escapeForScriptTag(js) {
  return js.replace(/<\/script/gi, '<\\/script');
}

function readSource(relPath) {
  const text = readFileSync(join(SRC, relPath), 'utf8');
  return relPath.endsWith('.js') ? escapeForScriptTag(text) : text;
}

function listSourceFiles(dir = SRC) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return listSourceFiles(full);
    return ['.html', '.js', '.css'].includes(extname(name)) ? [full] : [];
  });
}

// The Roleplay Practice app (src/roleplay.html and src/roleplay/) is a separate
// page, so its icons are not packed into the Cockpit files, and vice versa.
const ROLEPLAY_DIR = join(SRC, 'roleplay');
const ROLEPLAY_TEMPLATE = join(SRC, 'roleplay.html');
const isRoleplayFile = (file) => file === ROLEPLAY_TEMPLATE || file.startsWith(ROLEPLAY_DIR + '/') || file.startsWith(ROLEPLAY_DIR + '\\');
const cockpitSourceFiles = () => listSourceFiles().filter((f) => !isRoleplayFile(f));
const roleplaySourceFiles = () => [ROLEPLAY_TEMPLATE, ...listSourceFiles(ROLEPLAY_DIR)];

// Same conversion Lucide uses to map data-lucide="check-circle-2" to CheckCircle2.
function toPascalCase(name) {
  const camel = name.replace(/^([A-Z])|[\s-_]+(\w)/g, (_m, p1, p2) => (p2 ? p2.toUpperCase() : p1.toLowerCase()));
  return camel.charAt(0).toUpperCase() + camel.slice(1);
}

// ---------------------------------------------------------------------------
// Fonts → @font-face rules with the font files embedded as data
// ---------------------------------------------------------------------------
function buildFontsStyle() {
  const faces = FONTS.map(({ family, pkg, css, file }) => {
    const pkgDir = packageDir(pkg);
    const cssText = readFileSync(join(pkgDir, css), 'utf8');
    const block = cssText.split('@font-face').find((b) => b.includes(`/files/${file}`));
    if (!block) throw new Error(`Font ${file} not found in ${pkg}/${css}`);
    const weight = /font-weight:\s*([^;]+);/.exec(block)[1].trim();
    const style = /font-style:\s*([^;]+);/.exec(block)[1].trim();
    const range = /unicode-range:\s*([^;]+);/.exec(block)[1].trim();
    const data = readFileSync(join(pkgDir, 'files', file)).toString('base64');
    return [
      `    @font-face {`,
      `      font-family: '${family}';`,
      `      font-style: ${style};`,
      `      font-weight: ${weight};`,
      `      font-display: swap;`,
      `      src: url(data:font/woff2;base64,${data}) format('woff2');`,
      `      unicode-range: ${range};`,
      `    }`
    ].join('\n');
  });
  return [
    `  <style id="embedded-fonts">`,
    `    /* Source Serif 4, Plus Jakarta Sans and Geist Mono: SIL Open Font License 1.1.`,
    `       Embedded so the console looks the same offline and never contacts a font server. */`,
    ...faces,
    `  </style>`
  ].join('\n') + '\n';
}

// ---------------------------------------------------------------------------
// Lucide → only the icons the app uses, with the same createIcons() behavior
// ---------------------------------------------------------------------------
function findUsedIcons(files) {
  const names = new Set();
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(/data-lucide="([^"]+)"/g)) {
      if (!/^[a-z0-9-]+$/.test(m[1])) {
        throw new Error(`Icon names must be written out in full so the build can find them (found data-lucide="${m[1]}" in ${basename(file)}).`);
      }
      names.add(m[1]);
    }
  }
  return [...names].sort();
}

async function buildLucideScript(files) {
  const iconNames = findUsedIcons(files);
  const components = iconNames.map(toPascalCase);
  const entry = [
    `import { createIcons as lucideCreateIcons, ${components.join(', ')} } from 'lucide';`,
    `const icons = { ${components.join(', ')} };`,
    `// Same call shape as the full Lucide script: createIcons() uses the bundled icons by default.`,
    `window.lucide = { icons, createIcons: (options = {}) => lucideCreateIcons(Object.assign({ icons }, options)) };`
  ].join('\n');
  const result = await esbuild.build({
    stdin: { contents: entry, resolveDir: ROOT, loader: 'js', sourcefile: 'lucide-subset.js' },
    bundle: true,
    minify: true,
    format: 'iife',
    target: ['es2019'],
    legalComments: 'eof',
    write: false,
    logLevel: 'silent'
  });
  const js = result.outputFiles[0].text.trim();
  return {
    iconNames,
    tag: `  <script>/* Lucide ${LUCIDE_VERSION} icons (ISC license), trimmed to: ${iconNames.join(', ')} */\n${escapeForScriptTag(js)}\n  </script>\n`
  };
}

function buildChartScript() {
  const js = readFileSync(CHART_JS_FILE, 'utf8').trim();
  return `  <script>/* Chart.js ${CHART_JS_VERSION} (MIT license) */\n${escapeForScriptTag(js)}\n  </script>\n`;
}

// ---------------------------------------------------------------------------
// Assemble
// ---------------------------------------------------------------------------
function replaceMarker(html, marker, replacement) {
  const re = new RegExp(`^[ \\t]*<!-- ${marker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} -->\\n`, 'm');
  if (!re.test(html)) throw new Error(`Marker <!-- ${marker} --> not found in the page template`);
  // A replacer function keeps "$" characters in the replacement as-is.
  return html.replace(re, () => replacement);
}

// Two editions are built from the same source (A10):
//   trainer → dist/index.html   (everything)
//   learner → dist/learner.html (Student Portal only; trainer-only parts removed)
// In src/index.html, blocks between
//   <!-- @trainer-edition-only:start --> … <!-- @trainer-edition-only:end -->
// are left out of the learner file, and blocks between
//   <!-- @learner-edition-only:start --> … <!-- @learner-edition-only:end -->
// are left out of the trainer file. This prevents mistakes; it is not security.
const EDITIONS = [
  { id: 'trainer', file: 'index.html' },
  { id: 'learner', file: 'learner.html', title: 'Adult Professional English Coaching & Practice Workbench · Learner Edition' } // W37
];

function applyEditionBlocks(html, edition) {
  const block = (name) => new RegExp(`^[ \\t]*<!-- @${name}:start -->\\n[\\s\\S]*?^[ \\t]*<!-- @${name}:end -->\\n`, 'gm');
  const markerLines = (name) => new RegExp(`^[ \\t]*<!-- @${name}:(start|end) -->\\n`, 'gm');
  const drop = edition === 'learner' ? 'trainer-edition-only' : 'learner-edition-only';
  const keep = edition === 'learner' ? 'learner-edition-only' : 'trainer-edition-only';
  return html.replace(block(drop), '').replace(markerLines(keep), '');
}

async function build() {
  const template = readFileSync(join(SRC, 'index.html'), 'utf8');
  const fonts = buildFontsStyle();
  const lucide = await buildLucideScript(cockpitSourceFiles());
  const chart = buildChartScript();
  mkdirSync(DIST, { recursive: true });

  for (const edition of EDITIONS) {
    let html = applyEditionBlocks(template, edition.id);
    html = replaceMarker(html, '@edition', `    const APP_EDITION = \`${edition.id}\`;\n`);
    html = html.replace(/^[ \t]*<!-- @include (\S+) -->\n/gm, (_line, relPath) => readSource(relPath));
    html = replaceMarker(html, '@fonts', fonts);
    html = replaceMarker(html, '@vendor lucide', lucide.tag);
    html = replaceMarker(html, '@vendor chart.js', chart);
    if (edition.title) html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${edition.title}</title>`);

    const leftover = /<!-- @(include|fonts|vendor|edition|trainer-edition-only|learner-edition-only)\b[^>]*-->/.exec(html);
    if (leftover) throw new Error(`Unexpanded build marker in ${edition.file}: ${leftover[0]}`);
    if (/https?:\/\/(fonts\.googleapis|fonts\.gstatic|unpkg|cdn\.jsdelivr)/.test(html)) {
      throw new Error(`${edition.file} still points to an outside website. It must work offline.`);
    }

    writeFileSync(join(DIST, edition.file), html, 'utf8');
    const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
    console.log(`Built dist/${edition.file} (${edition.id} edition, ${kb} KB)`);
  }
  console.log(`Icons: ${lucide.iconNames.join(', ')}`);

  await buildRoleplay(fonts);
}

// ---------------------------------------------------------------------------
// Roleplay Practice app → site/index.html (the folder Netlify publishes).
// The Cockpit files are not copied there: they stay offline files.
// ---------------------------------------------------------------------------
const SITE = join(ROOT, 'site');

async function buildRoleplay(fonts) {
  const lucide = await buildLucideScript(roleplaySourceFiles());
  let html = readFileSync(ROLEPLAY_TEMPLATE, 'utf8');
  html = html.replace(/^[ \t]*<!-- @include (\S+) -->\n/gm, (_line, relPath) => readSource(relPath));
  html = replaceMarker(html, '@fonts', fonts);
  html = replaceMarker(html, '@vendor lucide', lucide.tag);
  // The ready-made scenarios: one copy in netlify/roleplay/library.mjs, shared with the server.
  const { LIBRARY } = await import(pathToFileURL(join(ROOT, 'netlify', 'roleplay', 'library.mjs')).href);
  const libraryJson = JSON.stringify(LIBRARY).replace(/</g, '\\u003c');
  if (!html.includes('/* @roleplay-library */ []')) throw new Error('Marker /* @roleplay-library */ [] not found in src/roleplay/app.js');
  html = html.replace('/* @roleplay-library */ []', () => libraryJson);
  const leftover = /<!-- @(include|fonts|vendor)\b[^>]*-->/.exec(html);
  if (leftover) throw new Error(`Unexpanded build marker in the Roleplay Practice page: ${leftover[0]}`);
  if (/https?:\/\/(fonts\.googleapis|fonts\.gstatic|unpkg|cdn\.jsdelivr)/.test(html)) {
    throw new Error('The Roleplay Practice page points to an outside website for fonts or scripts.');
  }
  mkdirSync(SITE, { recursive: true });
  writeFileSync(join(SITE, 'index.html'), html, 'utf8');
  const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
  console.log(`Built site/index.html (Roleplay Practice app, ${kb} KB). Icons: ${lucide.iconNames.join(', ')}`);
}

build().catch((err) => {
  console.error(`Build failed: ${err.message}`);
  process.exit(1);
});
