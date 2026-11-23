# Executive English SLA Cockpit & Coaching Console

A single-file web app for 1:1 English coaching of French-speaking adult professionals (CEFR B1–C1). It has a Trainer Cockpit and a Student Portal.

## Which file do I use?

- **`dist/index.html`**: the finished app. Open it in a browser, host it, or send it. This is the only file you need.
- `original.html`: the untouched Gemini Notebook version, kept for reference.
- `CHANGELOG.md`: what changed, in plain English.

## For whoever maintains the code

- Edit the files in `src/` only. Never edit `dist/` by hand.
- `src/index.html` is the page skeleton. Lines like `<!-- @include styles.css -->` are replaced by that file's contents during the build.
- Rebuild after any change (needs Node.js 18 or newer):

  ```
  npm run build
  ```
