# Executive English SLA Cockpit & Coaching Console

A single-file web app for 1:1 English coaching of French-speaking adult professionals (CEFR B1–C1). It has a Trainer Cockpit and a Student Portal.

## Which file do I use?

- **`dist/index.html`**: the finished app. Open it in a browser, host it, or send it. This is the only file you need.
- `original.html`: the untouched Gemini Notebook version, kept for reference.
- `CHANGELOG.md`: what changed, in plain English.
- `TESTING.md`: a step-by-step checklist to try every feature yourself.

## For whoever maintains the code

- Edit the files in `src/` only. Never edit `dist/` by hand.
- `src/index.html` is the page skeleton. Build markers in it are replaced during the build:
  - `<!-- @include file -->`: that file from `src/` (styles and JavaScript).
  - `<!-- @fonts -->`: the three fonts, embedded (SIL Open Font License).
  - `<!-- @vendor lucide -->`: only the Lucide icons used in `src/` (found automatically from `data-lucide="…"`).
  - `<!-- @vendor chart.js -->`: Chart.js.
- JavaScript stays in the original style: global functions, one `appState` object, `render…()` functions. New code goes in its own file in `src/js/` (`dates.js`, `storage.js`, …) and is listed in `src/index.html`.
- Setup once (needs Node.js 18 or newer): `npm install`
- Rebuild after any change: `npm run build`
- Run the automated browser checks (Chrome, Edge, Firefox and WebKit via Playwright): `npm test`
  - Firefox and WebKit test browsers: `npx playwright install firefox webkit`
- Visual comparison with the original, section by section (needs internet for the original's fonts): `node tests/visual-compare.mjs` (add `student` for the Student Portal, and `--align` to hide module 03 in both so the sections below it line up exactly)
