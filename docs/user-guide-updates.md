# User Guide sections to update

For: *User Guide & Operations Manual: Executive English SLA Cockpit & Coaching Console*. Prepared November 23, 2026, after the five build phases.

Each row says what the guide says now, what the console does now, and what to change.
- **Must update:** the guide would mislead a reader.
- **Should update:** new features to describe.
- **Worth checking:** the guide and the console already differed before this build; your call.

---

## 1. System Overview & Cognitive Architecture

| Section | What to change | Priority |
|---|---|---|
| 1 (last paragraph, "complete structural symmetry") | There are now **two files**: the trainer edition (`index.html`: Trainer Cockpit and Student Portal) and the learner edition (`learner.html`: Student Portal only). Learners receive their own file, and the two exchange **feedback files**. | Should update |

## 2. Trainer Operations Manual

| Section | What to change | Priority |
|---|---|---|
| 2.1 Pre-Session Diagnostic Intake | The intake now exists as **module 00 "15-Minute Diagnostic Intake Protocol"** in the Trainer Cockpit, not a "Diagnostic Tab". Describe what's on screen:<br>• the four phase buttons, each with a countdown<br>• the Syllable Timing / Glottal Elision flags<br>• the CEFR-level scenario card (B1, B2, C1)<br>• the three sliders<br>• the freezing stopwatch ("Learner Freezes / Learner Resumes"), which keeps the **longest pause**<br>• the three probes with hidden target answers and Correct / Partly / Not yet<br>• the Tool T1 fields<br>• **Save Intake**, which writes a summary to the notes log and the dossier, adds "Partly" and "Not yet" results to the error counts, then locks; **Start New Intake** clears it.<br>The guide's example scenario says "B1/B2"; the console now has a card for **C1** too. | Must update |
| 2.1 Phase 4 / Tool T1 | The agreed goal now appears as the **Program Goal card** at the top of both views: editable by you, read-only for the learner, and included in Export Dossier and the feedback file. | Should update |
| 2.2 Lesson table (10/60/30) | The table names engines the console doesn't use ("Spaced Retrieval Hub", "CAT Matrix"). Either rename them to the console's modules (02 Support Fading scheduler, 01 Accuracy Mode tagger, 04 Workbench) or note that they are teaching phases rather than screens. | Worth checking |
| 2.3 Intensive schedules | No change needed. The 35h track and its 45-minute blocks are unchanged. | — |

## 3. Deep Feature Guide

| Section | What to change | Priority |
|---|---|---|
| 3.1 CAF Balancer, Fluency Mode | The guide describes "shrinking countdown timers (60 → 45 → 30 seconds)". The console offers **45 / 60 / 90 s** presets, which was already the case before this build. New: **record during the countdown** ("Start recording with the countdown"). | Must update (timers); Should update (recording) |
| 3.2 Support Fading, Stage 2 | New: a **voice recorder** for the changed task (60-second target). | Should update |
| 3.2 Support Fading, Stage 3 | The **Prompt Cue** button now exists: a gold highlight and a soft chime (Chime On/Off), followed by the 3-second pause. Then **Self-repaired** or **Needed a model**. Both are logged in the notes. | Must update (the guide describes it as if it existed; check the wording matches) |
| 3.2 Support Fading, Stage 4 | Matches the guide now: **Self-repaired** schedules the 7- or 14-day check automatically, and **Re-teach** in the scheduler returns the task to Stage 2 with a notice. Mention that the scheduler shows live status ("Due in 5 days", "Overdue by 2 days"). | Should update |
| 3.3 Language Island Studio, Step 1 Life Audit | Now a **Life Audit (3 Business Days)** card: Situation, Who With, What I Needed to Say, and **Turn into Island**. | Should update |
| 3.3 Step 2 Scripting & Layering | Now **three tier boxes** joined into a Combined Passage, with a sentence counter and a 3–5 sentence warning that never blocks saving. | Should update |
| 3.3 Step 3 Interlocutor Bridge | The bridge question is now **required**: the console asks for one if it's missing. The old automatic default question is gone. | Should update |
| 3.3 Step 4 The 7 Communication Tools | Now seven cards with your purposes and the approved example phrases. You star **"Session focus"** tools; learners tick **"Practiced this week"**. | Should update |
| 3.3 (new) | Voice recording on each island (45-second target, euh/hum tally), and the optional **Check My Speech**. | Should update |
| 3.4 FSI Pattern Drill "Audio Engine" | The guide says drills have "built-in voice recording, metronome pacing, and visual countdowns". Now true for the **metronome** (40–160 bpm) and the 3-second Response countdown. Voice recording is on islands, Fluency and Stage 2, **not on each drill**. Check My Speech (if switched on) works on the Substitution and Transformation sentences. The guide's example drill sentences ("re-evaluate the contractual liabilities", "The regulator rejects the proposal") differ from the console's; that was already the case before. | Must update (recording claim); Worth checking (examples) |
| 3.5 Quick-Tagger table | The console tags four patterns (/h/, stress timing, adverb placement, make/do). The guide's fifth row, **Pragmatic**, maps to module 04's softening buttons, not a tagger button. "Rhythm metronome pacing" now exists (module 03). | Worth checking |

## 4. Learner Portal Guide

| Section | What to change | Priority |
|---|---|---|
| 4 (five-day sequence) | The routine is now a **"This Week's Practice Routine"** checklist in the Student Portal, with links and Start New Week. Day 1 mentions "annotated audio clips recorded during the lesson": recordings stay in the browser where they were made, so the learner only has them if **you download and send them**. Day 5: "upload … slides" isn't possible; only **.txt and .docx** can be uploaded (no slides, no PDF). | Must update |
| 4.1 Step 1 Session Debrief | "Logs into the portal to review the diagnostic notes … submitted by the trainer": there is **no login**. The learner **imports your feedback file** (Import Feedback → review → Apply). | Must update |
| 4.1 Step 2 Pattern Drills | "Speech-to-text self-evaluation to confirm phonetic clarity and rhythm": the speech check only compares **words** (missing and extra), with **no pronunciation or rhythm score**. It is **off by default**, works only in **Chrome and Edge**, and needs to be online. When used, the browser sends the audio to Google (Chrome) or Microsoft (Edge). | Must update |
| 4.1 Step 3 Island Studio Rehearsal | Matches now: record the island, compare with the 45-second target, and count "euh" / "hum". Add: **Download** to send the recording to you. | Should update |
| 4.1 Step 4 Artifact Upload | "The console automatically sanitizes proprietary company identifiers": masking is **not automatic or complete**. The learner clicks Mask Sensitive Details, types the names to hide, reviews the preview and applies it. It catches emails, phone numbers, links and listed names only; figures, project names and addresses can slip through. Keep the "Check before sharing" message. | Must update |

## 5. Online Classroom Delivery

| Section | What to change | Priority |
|---|---|---|
| 5.1 Dual-window setup | Opening steps refer to Gemini Notebook ("Studio panel → More → Open in new tab"). Replace with: open the hosted link (or the file) in two windows. New: **the two windows stay in sync** (a change in one appears in the other), and each keeps its own Trainer / Student view. | Must update |
| 5.2 Audio settings | Your feature list flagged this section. Check the **Microsoft Teams setting name**: the guide says "High Fidelity Audio", while recent Teams versions call it "High-fidelity music mode". Zoom's "Original Sound for Musicians" is still current. | Must check |

## 6. Site Sharing, Access Management & Technical Setup

| Section | What to change | Priority |
|---|---|---|
| 6 (intro) | It describes the console as hosted in Gemini Notebook. You'll host on **Netlify**: rewrite once hosting is set up. | Must update |
| 6.1 Sharing the link | Replace the Gemini steps:<br>• share the **learner edition** link (or file) with learners<br>• keep the **trainer edition** for yourself<br>• no Google accounts or viewer permissions are needed. | Must update |
| 6.2 Data privacy & persistence | Rewrite:<br>• everything is saved **in the browser on that device**, and the trainer and learner files keep separate data<br>• private windows may not save, and a warning appears<br>• clearing the browser's data erases it, so use Export Dossier and the feedback files to keep copies<br>• recordings stay in the browser too<br>• nothing leaves the computer, except speech audio while the optional speech check is in use. | Must update |
| 6.3 Offline file | Now true: fonts, icons and charts are **built into the file** (about 750 KB), so it works offline and contacts no outside website. Exceptions: the optional speech check needs the internet, and the microphone needs the browser's permission. Download from your hosting or GitHub instead of Gemini's "Download". | Must update |

## New sections to add

| New section | Content |
|---|---|
| Feedback file exchange (A8) | What each file contains, how to export and import, the review step, what is never deleted, the "Last feedback imported" date, and that you send the files by email yourselves. |
| The learner edition (A10) | What learners see and don't see, that it starts empty, the self-evaluation notes, and that it prevents mistakes but is not security. |
| Roleplay Practice results | **Import Roleplay Results** (Trainer Cockpit): learners send the results file downloaded from the Roleplay Practice app; the **Completed Roleplays** panel shows the feedback, the trainer note and the full transcript; **Remove** asks for a second click. The Student Portal's **Practice a Roleplay** button appears once the app's web address is set. |
| Roleplay Practice v2: speaking | **Speak** (record up to 60 seconds; check the words, then Send), **Listen** (hear the character), the **Spoken** tag, **Undo My Last Message**, **Log Out**, choosing the **Character's voice** in Edit Scenario, and the Student Portal's **Practice a Roleplay** button. |
| Privacy summary | One short list for clients' L&D/GDPR questions:<br>• the Cockpit's data stays in the browser; **Roleplay Practice is the exception:** what learners type or say (Speak) goes through a Netlify server (United States on the Free plan) to Google's Gemini AI (paid tier), and nothing is stored on the server, recordings included (see the app's Privacy section)<br>• data stays in the browser<br>• files are emailed by people, not sent by the console<br>• recordings never leave the device unless downloaded<br>• speech audio goes to Google or Microsoft only when the learner uses the speech check<br>• check masked text before sharing. |
