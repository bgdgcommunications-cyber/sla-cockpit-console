# Executive English SLA Cockpit & Coaching Console

A single-file web app for 1:1 English coaching of French-speaking adult professionals (CEFR B1–C1). It has a Trainer Cockpit and a Student Portal.

## Which file do I use?

- **`dist/index.html`**: the trainer edition (Trainer Cockpit and Student Portal). This is your file.
- **`dist/learner.html`**: the learner edition (Student Portal only, starts empty). Give this one to learners.
- Both are single, self-contained files: open them in a browser, host them, or send them. They exchange feedback files (see TESTING.md, Phase 4).
- `original.html`: the untouched Gemini Notebook version, kept for reference.
- `CHANGELOG.md`: what changed, in plain English.
- `TESTING.md`: a step-by-step checklist to try every feature yourself.
- `docs/user-guide-updates.md`: every User Guide section to update after this build.
- `docs/review-*.md`: the plans, wording and teaching content Sam approved for each phase.

## For whoever maintains the code

- Edit the files in `src/` only. Never edit `dist/` by hand.
- `src/index.html` is the page skeleton. Build markers in it are replaced during the build:
  - `<!-- @include file -->`: that file from `src/` (styles and JavaScript).
  - `<!-- @fonts -->`: the three fonts, embedded (SIL Open Font License).
  - `<!-- @vendor lucide -->`: only the Lucide icons used in `src/` (found automatically from `data-lucide="…"`).
  - `<!-- @vendor chart.js -->`: Chart.js.
  - `<!-- @edition -->`: sets `APP_EDITION` (`trainer` or `learner`).
  - `<!-- @trainer-edition-only:start/end -->` and `<!-- @learner-edition-only:start/end -->`: blocks kept in only one edition.
- The build writes both `dist/index.html` (trainer) and `dist/learner.html` (learner) from the same source.
- JavaScript stays in the original style: global functions, one `appState` object, `render…()` functions. New code goes in its own file in `src/js/` (`dates.js`, `storage.js`, …) and is listed in `src/index.html`.
- Setup once (needs Node.js 18 or newer): `npm install`
- Rebuild after any change: `npm run build`
- Run the automated browser checks (Chrome, Edge, Firefox and WebKit via Playwright): `npm test` (Firefox's test build does not start on every Windows version; `npx playwright test --project=chrome --project=edge --project=webkit` skips it)
  - Firefox and WebKit test browsers: `npx playwright install firefox webkit`
- Roleplay Practice app (standalone page): source in `src/roleplay.html` and `src/roleplay/`; the build writes `site/index.html`, which Netlify publishes. Trainer mode: add `?mode=trainer` to the address.
- Roleplay Practice server function (Netlify): `netlify/functions/roleplay.mjs` is the entry point; the work is in `netlify/roleplay/`:
  - `validate.mjs` request checks and limits · `auth.mjs` access codes and signed scenario cards · `usage.mjs` daily limit per access code (Netlify Blobs)
  - `gemini.mjs` Gemini calls · `prompts.mjs` the approved AI instructions · `library.mjs` the ready-made scenarios (also built into the page)
  - Secrets and settings go in Netlify environment variables only (listed in `netlify.toml`). Server checks with stand-ins for Gemini and the usage store: `npm run test:server`
- Visual comparison with the original, section by section (needs internet for the original's fonts): `node tests/visual-compare.mjs` (add `student` for the Student Portal, and `--align` to hide module 03 in both so the sections below it line up exactly)
