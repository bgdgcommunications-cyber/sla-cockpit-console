# For your review: Phase 4 plan (A8 Feedback files, A10 Learner edition)

Prepared November 23, 2026.

> **Approved by Sam on November 23, 2026: all items as written, with the recommended answer to each decision.** Q6: the learner file starts empty, without the sample-profile menu or Reset. Q7: learners get the self-evaluation form. Q8: the feedback file carries CEFR level, course track and hours completed. Q9: the learner buttons also appear in the trainer file's Student Portal.

**How to reply:** "Approve all", or list the numbers you want changed. There are four decisions (Q6–Q9); my recommendation is given for each.

---

## Part 1: Plan

### A10 Learner edition (`dist/learner.html`)
- The build makes a second file from the same source. Everything you approve in the Student Portal works the same in it.
- **Removed from the learner file:**
  - the Trainer Cockpit button
  - module 00 (Diagnostic Intake)
  - your notes form ("Add Diagnostic Entry" with "Observed Independence")
  - the Prompt Cue controls
  - your two file buttons (below)
- As agreed, this prevents mistakes but is not real security: a technical person could still read the file's code.
- **Saved separately:** the learner file keeps its own saved data, so you can open both files on the same computer without them mixing.
- **❓ Q6. Should the learner file start empty?** Recommended: **yes**.
  - With no sample profile (no Claire, Julien or Amélie data), the learner's screen holds only their own work and what you send them.
  - Also recommended: remove the "Illustrative Learner Profile" menu and the Reset button from the learner file, since they only make sense for your demos.
  - Until the first import, a welcome line explains what to do (W36).
- **❓ Q7. Should learners get a self-evaluation form?** Recommended: **yes**. Your spec also asks learners to send "self-evaluation notes" (A8), so the learner file has a simple **Add Self-Evaluation Note** form (W44) in place of your notes form.
  - Notes are dated and tagged "Self-Evaluation".
  - They appear in the learner's log and travel to you in the practice file.

### A8 Feedback file exchange
- **Your side (Trainer Cockpit):** two new buttons next to Export Dossier.
  - **Export Feedback for Learner** saves a small file containing:
    - the program goal
    - intake summaries
    - your notes
    - error counts
    - islands
    - delayed checks
    - session-focus tools
  - **Import Practice File** reads the learner's practice file.
- **Learner side (Student Portal):** two buttons.
  - **Import Feedback** shows a summary of what will change (W41) before anything happens. "Apply Feedback" then adds it.
  - **Export Practice File** saves a file containing:
    - the learner's own island drafts
    - their Life Audit
    - routine progress
    - "Practiced this week" ticks
    - self-evaluation notes
- **Nothing the other person made is ever deleted:**
  - When a learner imports feedback, their own drafts, Life Audit, routine and self-evaluation notes are kept. Your notes, checks and islands are added, or updated if they already came from you before.
  - Your error counts, program goal and focus stars replace theirs, because you are the reference for those.
  - When you import a practice file, the learner's islands arrive as **Draft** (for you to Verify), and their self-evaluation notes appear in your log tagged "Self-Evaluation".
- **"Last feedback imported: Nov 23, 2026"** (and "Last practice file imported: …" on your side) is shown under the buttons.
- **Files are plain data with a `.json` ending,** small enough to email. Opening one by mistake in a text editor is harmless. Choosing the wrong kind of file gives a clear message (W43).
- **Never included:** voice recordings (Phase 5), and nothing is ever sent anywhere. You and your learners send the files by email yourselves.
- **❓ Q8. Should the feedback file also carry the learner's CEFR level, course track and hours completed?** Recommended: **yes**. The learner's drills and scenarios then match the level you set.
- **❓ Q9. Should the two learner buttons also appear in the Student Portal of your trainer file?** Recommended: **yes**. You can then test the exchange without the learner file, and a learner given the trainer file by mistake still has the buttons.

### Testing
Your check, done for real:
1. Export feedback from the Trainer Cockpit in one browser.
2. Import it into the learner file in a *different* browser (Chrome → Edge).
3. The notes, goal and checks appear there.
4. Then the practice file goes the other way.

I'll also confirm:
- the learner file has no Trainer Cockpit button and no module 00
- both files keep separate saved data
- importing never deletes the other side's work
- a wrong file is refused cleanly

---

## Part 2: New on-screen wording

- **W36. Learner file welcome line** (until the first import): "Welcome! Import the feedback file from your trainer to load your program goal, notes and practice items."
- **W37. Learner file browser-tab title:** "Adult Professional English Coaching & Practice Workbench · Learner Edition". The header label stays "STUDENT PRACTICE PORTAL".
- **W38. Buttons:**
  - Trainer: **Export Feedback for Learner** · **Import Practice File**
  - Learner: **Import Feedback** · **Export Practice File**
- **W39. Status lines:** "Last feedback imported: Nov 23, 2026" · "Last practice file imported: Nov 23, 2026" · "Not imported yet" (before the first import)
- **W40. Review panel:**
  - Heading: "Review before importing"
  - Reassurance: "Nothing you created will be deleted."
  - Buttons: **Apply Feedback** (or **Apply Practice File**) · **Cancel**
- **W41. Review lines** (only the lines that apply are shown):
  - "Program goal: will be replaced"
  - "Intake summaries: 1 new"
  - "Notes: 3 new"
  - "Islands: 2 new, 1 updated"
  - "Delayed checks: 2 new, 1 updated"
  - "Error counts: will be updated"
  - "Session focus tools: Break Away, Say What?"
  - "Level and track: B2 · 20h Standard · 6.0h completed"
  - Practice files: "Island drafts: 2 new" · "Life Audit: 4 new entries" · "Self-evaluation notes: 3 new" · "Weekly routine: 3 / 5 days done (week started Nov 23)" · "Practiced this week: Baiting, Break Away"
- **W42. After importing:** "Feedback imported. Your own work was kept." / "Practice file imported. The learner's islands are marked Draft for you to verify."
- **W43. Wrong file:**
  - Learner side: "This file can't be imported here. Please choose a feedback file exported from the Trainer Cockpit."
  - Trainer side: "This file can't be imported here. Please choose a practice file exported from the Student Portal."
- **W44. Self-evaluation form** (learner file):
  - Heading: "Add Self-Evaluation Note"
  - Label: "What went well, and what to work on next"
  - Button: **Save Note**
  - Log tag and focus: "Self-Evaluation"
- **W45. File names:** `feedback-for-learner_2026-11-23.json` · `practice-file_2026-11-23.json`
