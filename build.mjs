#!/usr/bin/env node
// Build step for the Executive English SLA Cockpit & Coaching Console.
//
// Reads the editable source files in src/ and writes the finished,
// single-file app to dist/index.html.
//
// src/index.html is the page skeleton. Wherever it contains a line like
//   <!-- @include styles.css -->
// that line is replaced by the full contents of src/styles.css.
//
// Usage:  node build.mjs     (or: npm run build)

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = join(ROOT, 'src');
const DIST = join(ROOT, 'dist');

const INCLUDE_LINE = /^[ \t]*<!-- @include (\S+) -->\n/gm;

function readSource(relPath) {
  const text = readFileSync(join(SRC, relPath), 'utf8');
  // A literal "</script" inside inlined JavaScript would end the <script>
  // element early, so escape it (the escaped form means the same thing to JS).
  return relPath.endsWith('.js') ? text.replace(/<\/script/gi, '<\\/script') : text;
}

function expandIncludes(html) {
  // A replacer function is used so "$" characters in the sources are kept as-is.
  return html.replace(INCLUDE_LINE, (_line, relPath) => readSource(relPath));
}

function build() {
  const template = readFileSync(join(SRC, 'index.html'), 'utf8');
  const output = expandIncludes(template);
  if (/<!-- @include /.test(output)) {
    throw new Error('An @include marker was not expanded. Check src/index.html.');
  }
  mkdirSync(DIST, { recursive: true });
  writeFileSync(join(DIST, 'index.html'), output, 'utf8');
  const kb = (Buffer.byteLength(output, 'utf8') / 1024).toFixed(1);
  console.log(`Built dist/index.html (${kb} KB)`);
}

build();
