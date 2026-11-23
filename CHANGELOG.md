# Changelog

A plain-English record of what changed in the Executive English SLA Cockpit & Coaching Console, newest first.

## Phase 2: Diagnostic Intake, Program Goal, Prompt Cue (November 23, 2026)

All teaching content and wording were approved by Sam on November 23, 2026 (see `docs/review-phase-2-and-teaching-content.md`).

### A1 Diagnostic Intake (new module 00, Trainer Cockpit only)
- New first module, "15-Minute Diagnostic Intake Protocol", following User Guide 2.1. It is hidden in the Student Portal.
- Four phase buttons, each with its own countdown (3, 7, 3 and 2 minutes).
- **Phase 1:** Syllable Timing and Glottal Elision flags.
- **Phase 2:** a workplace scenario card for the selected CEFR level (B1, B2 or C1), three 1–5 sliders, and a freezing stopwatch. Click "Learner Freezes" and "Learner Resumes"; it keeps the longest pause in seconds.
- **Phase 3:** the guide's three contrastive probes, each with a hidden target answer and Correct / Partly / Not yet buttons. "Took a decision" is scored as Partly.
- **Phase 4:** the Tool T1 Needs Matrix, shared with the Program Goal card.
- **Save Intake:**
  - Adds a summary to the Diagnostic Notes log and to Export Dossier.
  - Adds flagged problems to the matching error counts ("Partly" and "Not yet" both count).
  - Then locks, so nothing is counted twice. "Start New Intake" clears the form.
- An intake in progress survives closing the tab.

### A2 Program Goal (Tool T1 Needs Matrix)
- New "Program Goal" card near the top: Target Audience, Observable Action, Execution Conditions, Mastery Criteria. The guide's examples appear as grey hints.
- Editable in the Trainer Cockpit; read-only in the Student Portal, with a short message while it is still empty.
- Included in Export Dossier.
- Loading a different sample profile now also clears the program goal and intake. The confirmation wording says so.

### A3 Prompt Cue and automatic stage rules
- **Stage 3, Trainer Cockpit:**
  - **Prompt Cue** briefly lights the panel gold, plays a soft chime (Chime On / Off is remembered) and starts the 3-second silent pause.
  - **Self-repaired** schedules the delayed check (7 or 14 days, 14 by default, with an editable task name), logs a "3s Self-Repair" note and moves to Stage 4.
  - **Needed a model** logs a "Coached Model Needed" note and stays in Stage 3.
- The Student Portal keeps the plain 3-second timer.
- **Re-teach** in the scheduler now also sends Support Fading back to Stage 2, with a short notice.

### Checks
- 108 automated checks pass in Chrome, Edge and WebKit (Safari's engine).
- Apart from the new card and module, the page is still pixel-identical to the original, except for the Phase 1 status wording.

## Phase 1: Foundation fixes (November 23, 2026)

### Saving in this browser (0.1)
- Outside Gemini Notebook, the console now saves automatically in the browser as you work: settings, notes, islands, delayed checks and workplace drafts. Close the tab, reopen the file, and everything is where you left it.
- Inside Gemini Notebook, it still uses Gemini's own saving, exactly as before.
- Data saved by older versions still loads. Anything missing or damaged is filled in from the sample profile instead of breaking the page.
- If a browser refuses to save (some private windows do), a warning bar says so: "This browser is not saving your changes…"
- If the console is open in two windows at once (the User Guide's dual-window setup), a change made in one window appears in the other, and neither window overwrites the other's work. Each window keeps its own Trainer or Student view.
- Choosing a different sample learner profile now asks first, because it replaces the current notes, islands and delayed checks: "Loading this profile replaces the current notes, islands and delayed checks with its samples." with **Load Profile** and **Cancel**.
- Saved data stays in that browser on that computer. A learner's entries on their laptop stay on their laptop.

### Export Dossier everywhere (0.2)
- Outside Gemini Notebook, Export Dossier now downloads the .txt file directly (before, it did nothing).
- The dossier uses today's date and has two new sections: Program Goal (Tool T1 Needs Matrix) and Diagnostic Intake Summary. Both say "Not recorded yet." until Phase 2 adds those features.

### Real dates (0.3)
- The header shows today's date. New notes are dated today. Scheduling counts from today.
- Fixed the bug that made scheduled dates one day early in France.
- The scheduler's Status column is now live: "Due in 5 days", "Due in 1 day", "Due today", "Overdue by 1 day", "Overdue by 2 days". Pass and Re-teach still show "Retained" and "Re-teach".
- The 7-day and 14-day options show real dates, for example "14 Days (Dec 07)".
- The sample profiles' dates move with today and keep their original spacing. For example, Claire's checks are always due in 9 and 14 days when her profile is loaded.
- If the console stays open past midnight, the dates update when you come back to the window.

### Works offline (0.4)
- The chart tool (Chart.js 4.5.1) and the icons (Lucide 1.43.0, only the five the console uses) are built into the file.
- The three fonts (Source Serif 4, Plus Jakarta Sans, Geist Mono) are built in too. The console looks the same offline and never contacts Google's font servers.
- The file no longer loads anything from the internet. It is now about 620 KB; before, it was 130 KB but downloaded from three outside websites every time it opened.
- Compared side by side with the original, the page is pixel-identical apart from the new Status wording.

### Two existing bugs fixed along the way
- Module 04: changing the Professional Domain now also replaces the email in the text box. Before, the box kept the old email while the analysis below switched to the new domain.
- Module 02, Stage 4: the confirmation "Scheduled delayed parallel check for (date)." now stays on screen. Before, it was erased the moment it appeared.

## Setup (November 23, 2026)

Nothing changes for you or your learners yet. This step only gets the project ready to be worked on safely.

- Created the project folder `sla-cockpit-console`, inside your SLA Cockpit Console folder.
- `original.html` is an untouched copy of the file Gemini Notebook made. It stays as the reference copy and will never be edited.
- The app's code is now split into three editable parts in the `src` folder: the page layout, the visual style, and the app's behavior.
- A build step puts the parts back together into one finished file, `dist/index.html`. Right now that file is identical to the original, byte for byte.
- Started a version history (Git), so every approved phase is saved as a checkpoint that can be restored.
