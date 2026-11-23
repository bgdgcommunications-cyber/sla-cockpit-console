# Changelog

A plain-English record of what changed in the Executive English SLA Cockpit & Coaching Console, newest first.

## Phase 4: Feedback files and the learner edition (November 23, 2026)

Plan, wording and decisions approved by Sam on November 23, 2026 (see `docs/review-phase-4.md`).

### A10 Learner edition: `dist/learner.html`
- The build now makes two files from the same source: `dist/index.html` (yours) and `dist/learner.html` (for learners).
- **Left out of the learner file:**
  - the Trainer Cockpit switch
  - module 00 (Diagnostic Intake)
  - your notes form
  - the Prompt Cue controls
  - the sample-profile menu
  - Reset
- This prevents mistakes; it is not security.
- **The learner file starts empty,** with a welcome line until the first feedback file is imported. It has an **Add Self-Evaluation Note** form; these notes are tagged "Self-Evaluation".
- **Each file keeps its own saved data,** so both can be opened on the same computer without mixing.
- Its browser tab reads "… · Learner Edition", and Export Dossier shows "Profile: Learner Edition".

### A8 Feedback file exchange
- A slim row under the control bar holds the buttons. The control bar itself keeps its original look.
- **Trainer Cockpit:**
  - **Export Feedback for Learner** saves `feedback-for-learner_<date>.json` with the program goal, intake summaries, your notes, error counts, islands, delayed checks, session-focus tools, and the CEFR level, track and hours.
  - **Import Practice File** reads the learner's file.
- **Student Portal** (learner file, and your file's Student Portal):
  - **Import Feedback.**
  - **Export Practice File** saves `practice-file_<date>.json` with the learner's own island drafts, Life Audit, routine progress, "Practiced this week" ticks and self-evaluation notes.
- **Every import shows "Review before importing" first,** listing what will change, then **Apply** or **Cancel**.
- **Nothing the other person made is deleted:**
  - Learners keep their own drafts, Life Audit, routine and self-evaluation notes.
  - Your program goal, error counts and focus stars become the reference.
  - The learner's islands arrive in your file as **Draft** for you to verify.
- Importing the same file twice adds nothing ("Nothing new in this file.").
- A wrong or damaged file is refused with a clear message.
- **"Last feedback imported: Nov 23, 2026"** (or "Last practice file imported: …") shows next to the buttons.
- Nothing is sent anywhere: you and your learners email the files yourselves.

### Checks
- 163 automated checks pass in Chrome, Edge and WebKit (Safari's engine). One of them is a real exchange between browsers: the trainer exports in Chrome, the learner imports and replies in Edge, and the trainer imports the reply in Chrome.
- Every module without new parts, and the control bar, are still pixel-identical to the original, apart from the Phase 1 status wording.

## Phase 3: Island Studio, 7 Tools, Metronome, Weekly Routine (November 23, 2026)

Plan, wording and decisions approved by Sam on November 23, 2026 (see `docs/review-phase-3.md`).

### A4 Language Island Studio (module 03)
- **Life Audit (3 Business Days):** a new card where learners note Situation, Who With and What I Needed to Say. Entries are dated automatically.
  - **Turn into Island** copies an entry into the island builder: the situation becomes the topic, and what they needed to say becomes Tier 1.
- **Three-tier builder:** the single passage box is now Tier 1 Core Facts, Tier 2 Narrative Incident and Tier 3 Strategic Viewpoint.
  - A live **Combined Passage** preview joins them, with a sentence counter.
  - Outside 3–5 sentences, a gentle warning appears; it never blocks saving.
- **The bridge question is now required.** The automatic default bridge is gone; leaving it empty shows a clear message.
- Existing islands keep working exactly as before.

### A5 The 7 Communication Tools (module 03)
- Seven cards, each with its purpose from the User Guide and an example phrase.
- **Trainer Cockpit:** "☆ Focus this session" stars one or several tools.
- **Student Portal:** the learner sees the starred tools and ticks "Practiced this week". You see "✓ Practiced this week" on those cards.

### A6 Rhythm Metronome (module 03)
- Under the pattern drills:
  - speed 40–160 beats per minute
  - Start / Stop
  - a pulsing dot
  - Sound On / Off
- Measured at 60 bpm: one beat per second. The speed and the sound setting are remembered.

### A7 Weekly practice routine (Student Portal only)
- "This Week's Practice Routine" sits under the Program Goal.
  - It shows the five days from the User Guide, each with a tick box and a link to its module, plus progress ("2 / 5 days done").
  - **Start New Week** clears the ticks, including the 7 Tools "Practiced this week" ticks.

### A9 Small fixes
- The Student Portal guidance in module 03 now says "Practice Recall", matching the button.

### Not cleared by sample profiles or Reset
- Loading another sample profile, or Reset, doesn't touch the Life Audit, the 7 Tools marks, the weekly routine or the metronome settings. The confirmation message lists exactly what it replaces.

### Checks
- 144 automated checks pass in Chrome, Edge and WebKit (Safari's engine).
- Module 03 has new parts. Every other module is still pixel-identical to the original, apart from the Phase 1 status wording.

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
