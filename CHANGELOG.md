# Changelog

A plain-English record of what changed in the Executive English SLA Cockpit & Coaching Console, newest first.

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
