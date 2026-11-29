# Changelog

A plain-English record of what changed in the Executive English SLA Cockpit & Coaching Console, newest first.

## Roleplay Practice v2: speaking, Listen and fixes (November 29, 2026; tested by Sam and published to the live demo the same evening)

Approved by Sam on November 29, 2026 ("Approve all", with Listen included, 60-second answers and Undo Last Message). Built on the test branch first, to save Netlify credits; one update to the live demo after Sam's testing.

**Speaking (voice)**
- **Speak:** a microphone button next to the message box. The learner speaks (up to 60 seconds); Gemini writes down exactly what was said, mistakes included; the words appear in the box to check, correct and send. Typing still works. Hidden in browsers that can't record.
- **Read replies aloud:** a check box above the buttons, **on by default** (Sam's choice, November 29, 2026). Each new character reply is read aloud automatically; learners can untick it, and the browser remembers their choice. If the audio fails, nothing interrupts the conversation; the Listen button is still there.
- **Hear My Recording:** learners can hear their own recording before sending (button next to Speak) and after sending (under their message). Recordings stay in the page's memory only, are never saved or sent anywhere else, and are dropped at Start Again, New Scenario, Log Out or when the page is closed. Privacy text updated.
- **Listen:** each of the character's messages has a Listen button, read aloud by a Gemini voice (female or male, chosen with the scenario; a little slower at B1). The audio is reused if the learner listens again.
- **Spoken messages** are marked "Spoken" in the conversation, the feedback transcript, the results file and the Cockpit. The feedback ignores spelling and possible transcription slips in them.
- Recordings and audio are never saved, on the server or in the browser. Privacy notice, first-use notice and privacy text updated.
- Technical: new server tasks `transcribe` and `speak`; voice model set with `GEMINI_MODEL_SPEECH` (default `gemini-3.8-flash-lite-tts`, then `gemini-3.8-flash-tts`, then `gemini-3.1-flash-tts-preview`); recordings up to about 1.8 MB; microphone allowed and audio playback added in the security headers. Voice requests count toward the daily limit.

**Fixes from the first live tests**
1. **Log Out** button at the top of the page (asks first if the roleplay hasn't been downloaded).
2. **Undo My Last Message:** takes back the last message and the character's reply; the message returns to the box to change and resend.
3. **Say That More Simply:** brought into view when it appears, and unavailable until the character says something new.
4. The ready-made scenarios no longer say "You are" twice; the AI is told not to start the learner's role with "You are". Older copies of the ready-made cards still work.
5. A note under Download Results explains the file is for the Cockpit, with a tip for a clean PDF.
6. At B2 and C1 the character asks at least one more question (C1: two) before agreeing; feedback explanations no longer present preferences as fixed rules.
7. The Cockpit's Student Portal shows **Practice a Roleplay**, opening the demo at the learner's level (A1–A2 open at B1, C2 at C1).
8. Netlify skips a new deploy when a change touches only documents or tests.

**Checks:** 42 server checks and 55 app checks pass (11 new for the app, 14 new for the server); an accessibility scan (WCAG 2.1 AA, axe-core) of the new controls found no issues.

## Roleplay Practice: first live tests (November 29, 2026)

Approved by Sam on November 29, 2026.

- **Live on the demo site:** https://roleplay-practice-demo.netlify.app (branch `roleplay-module`, Netlify Free plan). First runs at B1 and B2 worked; both results files import into the Cockpit.
- **Found in the Netlify logs:** Gemini rejects the first request format (the fixed answer structure) on every call, and the app falls back to the simpler format. Likely effect: "What you can do" comes back empty.
- **Logging:** when Gemini rejects a request, the log line now includes Google's short explanation (one line, at most 300 characters; about the request format, not the conversation), so the cause can be fixed.
- **Fix:** Google's explanation showed it rejected the format value `application/json`. The app now sends `APPLICATION_JSON`, the value listed in Google's GenerationConfig reference. The fallback to the simpler format stays as a safety net.
- **Access codes:** in `ROLEPLAY_ACCESS_CODES`, the label and code must be separated by a colon (`demo:Code`), not a dash; learners type only the part after the colon.

## Roleplay Practice: batch B after the independent review (November 29, 2026)

Approved by Sam on November 29, 2026 (Q25–Q30, W97–W103), for demo use; Netlify paid options (EU region) to be considered before a real launch.

- **Q25 Protecting a roleplay:** reopening the same link keeps the roleplay. **New Scenario** and **Start Again** ask for a second click when the learner has written something and hasn't downloaded the results (W100). Opening a different link asks first (W101).
- **Q26 Privacy:** a **Privacy** link in the footer opens the approved privacy text (W103).
- **Q27 Clear This Browser:** removes the access code and any saved roleplay from that computer, after a confirmation (W102).
- **Q28 Trainer note:** the AI is now told the learner may read it. In the app, it shows only in trainer mode unlocked with the trainer code; `?mode=trainer` alone isn't enough.
- **Q29:** the AI is told not to describe names as "fictional" in the scenario cards it writes.
- **Q30:** usage records older than 90 days are deleted (once a day per access code).
- **Fix found while building Q25:** a level link (`#level=…`, from the Cockpit) no longer changes the level of a scenario that's already open, which would have made the server refuse it.
- The draft messages W97–W99 from batch A are now approved.
- Checks: 44 for the app, 27 server checks, 6 Cockpit roleplay checks.

## Roleplay Practice: fixes after the independent review, batch A (November 29, 2026, not live yet)

An independent review (a separate reviewer that had not seen how the app was built) checked security, privacy, correctness, the approved wording, accessibility and tests. It found no way for the Gemini key to leak and no way for AI text or imported files to run as code. Batch A fixes everything that needed no new wording from Sam; batch B (new wording, privacy page) waits for his approval.

**Cost control and misuse**
- **Signed scenario cards:** the server only accepts a scenario card it issued itself (signed with a secret only the server holds) or one of the ready-made scenarios. Nobody can rewrite the character's instructions or make a fake link that shows other text under the app's name.
- **Saving an edited scenario in trainer mode** now needs the trainer code (`ROLEPLAY_TRAINER_CODE`), because the server signs the edited card.
- **One access code per organization** (`ROLEPLAY_ACCESS_CODES`, as `label:code` pairs), as decided in Q18. One can be switched off without affecting the others. Spaces and line breaks pasted around codes are ignored.
- **Daily limit per access code** (default 300 AI requests, about 25 roleplays; `ROLEPLAY_DAILY_LIMIT`), recorded in Netlify Blobs without any learner text. This also gives usage figures per organization.
- **Visitor limit raised to 120 requests a minute,** so a whole training room on one internet address isn't blocked.

**Bugs and reliability**
- An empty "Character's style" no longer blocks the roleplay (the server fills in "Professional and friendly.").
- After a reload while a reply was on its way, the unanswered message goes back into the box, and hints work again.
- **New Scenario** and the ready-made scenarios can't be clicked while a reply, scenario or feedback is on its way.
- A sentence starter can't push a message past 800 characters.
- Gemini: when Google rejects the request format, the server tries without the schema first (keeping the thinking level), then plain, and logs it. An answer cut off by the token limit is reported. If the feedback model isn't found, the conversation model is used.

**Accessibility and security headers**
- Screen readers hear only the new message instead of the whole conversation, and focus moves to "Your feedback" when the report appears.
- Security headers: other websites can't show the app inside their own pages, and the page can only talk to its own server. (Voice, when it comes, will need the microphone allowed in `netlify.toml`.)

**Content**
- The demo scenarios no longer show authoring notes ("a fictional transport company", "so the learner must suggest options"). They now live in one shared file, `netlify/roleplay/library.mjs`, used by both the page and the server.

**Tests**
- The browser tests now go through the real server checks (access codes, request checks, signatures) and apply the security headers.
- 37 app checks, 6 Cockpit roleplay checks, 25 server checks.

**Draft wording for Sam's approval (in the batch B document):** W97 trainer code needed to save, W98 daily limit reached, W99 scenario can't be used.

## Roleplay Practice, Phase 5: demo package and final checks (November 28, 2026, not live yet)

Phase 4 wording (W87–W95) approved by Sam on November 28, 2026. Decision Q24: "New learner (blank)" also clears Completed Roleplays.

- **Choose a scenario** (W67) now lists three ready-made demo scenarios, one per level. Choosing one opens its card at its own level, without using AI credits, and trainers can share it with **Copy Learner Link**:
  - B1: Rescheduling a client meeting
  - B2: Negotiating a deadline extension
  - C1: Defending a training budget (with a finance director)
- Sam approved them as demo content, to adjust later (in `src/roleplay/app.js`, `RP_LIBRARY`).
- Cockpit: **New learner (blank)** also clears Completed Roleplays; its confirmation message says so (W96).
- Final checks: all app screens pass an automated WCAG 2.1 AA accessibility scan (axe-core) with no issues. Firefox and Safari still need checking by hand (see TESTING.md).
- Checks: 30 for the app, 6 Cockpit roleplay checks, 16 server checks. (Corrected after the independent review; the first version of this entry said 32.)

## Roleplay Practice, Phase 4: feedback, results and the Cockpit connection (November 28, 2026, not live yet)

Phase 3 wording (W81–W86) approved by Sam on November 28, 2026.

**In the app**
- When the conversation ends (by the character, or with **End and Get Feedback**), the feedback report appears with the approved sections (W71): How it went, What you did well, What you can do (with the CEFR scale), Things to work on (You wrote / A more natural way / Why), Next time, try this, and the Full transcript.
- The trainer note shows only in trainer mode (Q21). If the feedback can't be written, **Get Feedback** tries again.
- **Download Results** saves a results file; **Print or Save as PDF** prints the full scenario, the report and the transcript, without the buttons (W72).

**In the Cockpit**
- Trainer Cockpit: **Import Roleplay Results** and a **Completed Roleplays** panel (shown once something is imported) with the report, the trainer note and the full transcript. The same roleplay can't be imported twice; **Remove** asks for a second click. Saved with the rest of the trainer's data (saved-data version 7).
- Student Portal: the **Practice a Roleplay** button is ready, and appears once the app's web address is filled in (`ROLEPLAY_APP_URL` in `src/js/roleplay-results.js`).
- The learner edition has no roleplay import.

**Checks:** 28 browser checks for the app, including a round trip from the app's Download Results into the Trainer Cockpit; 5 Cockpit checks; 16 server checks. The phase 1 saving check now expects version 7.

New wording for Sam's review: W87–W95.

## Roleplay Practice, Phase 3: the conversation (November 28, 2026, not live yet)

Phase 2 wording (W75–W80) approved by Sam on November 28, 2026.

- **Start Roleplay** on the scenario card opens the conversation with the character's opening line. During the roleplay the card is compact: the goal and useful phrases stay visible, and "Show full scenario" opens the rest.
- **Send** (or Enter; Shift+Enter for a new line), **Say That More Simply** (shown with a "More simply" tag), **Give Me a Hint** (sentence starters that go into the message box when clicked), and the "Message 2 of 12" counter (W69–W70).
- The character ends the conversation when the goal is reached or at the 12th message; **End and Get Feedback** ends it too (the feedback report comes in Phase 4). **Start Again** repeats the same scenario.
- If a reply fails, the learner's message goes back into the box, so nothing is lost.
- The conversation is saved in this browser until a new scenario is started (W72). Trainers can't edit a scenario during a roleplay.
- New wording for Sam's review: W81–W86.
- 20 browser checks for the app (11 new), 16 server checks.

## Roleplay Practice, Phase 2: the app page and scenarios (November 28, 2026, not live yet)

Phase 1 review approved by Sam on November 28, 2026 (`docs/review-roleplay-phase-1.md`).

- New standalone page, built to `site/index.html` (the folder Netlify publishes). The Cockpit files in `dist/` are unchanged and are not published.
- Screens: access code (W65, checked by the server without using AI credits), first-use notice (W66), level choice, "Describe your own situation" (W67), and the scenario card (W68).
- Trainer mode (add `?mode=trainer` to the address): "Trainer brief", the opening line and signs of success, **Edit Scenario**, and **Copy Learner Link** (W74). The link carries the scenario and level after "#", so nothing is stored on a server.
- A learner link works even before the access code is entered, and `#level=B1` opens the app at a level (for the Cockpit's future **Practice a Roleplay** button).
- All approved messages (W73). AI text is always shown as plain text.
- New wording for Sam's review: W75–W80 and a few labels (see the Phase 2 summary).
- 9 browser checks (`tests/roleplay-app.spec.mjs`) with a stand-in server; 16 server checks.

## Roleplay Practice, Phase 1: server connection (November 28, 2026, not live yet)

Requested by Sam: a business English roleplay app for practice between sessions, also usable as a demo for training organizations. Decided the same day: a standalone app that works with the Cockpit (learner links, a Practice a Roleplay button, and Import Roleplay Results in the Trainer Cockpit), rather than a module inside it. This first phase adds only the behind-the-scenes connection to Google's Gemini AI; there are no new screens yet.

- New `netlify.toml` and a Netlify server function at `/api/roleplay`. It holds the Gemini key (never sent to the browser), checks an access code, limits message length and the number of messages, and stores nothing.
- Five jobs: create a scenario card, play the character, say the last message more simply, give sentence starters, and write encouraging, CEFR-based feedback.
- The instructions given to the AI are a draft until Sam approves the Phase 1 review document.
- 15 automated server checks (`npm run test:server`) use a stand-in for Gemini, so they cost nothing and need no internet.
- The Cockpit files in `dist/` are unchanged.

## Session length for the hours counter (November 24, 2026)

Requested by Sam for a pilot with 60-minute weekly sessions on Teams.

- Module 05 has a new **Session Length** choice next to **Log Completed Block**, shown on the 20h track: **60 minutes** or **75 minutes** (75 stays the default, as before).
- With 60 minutes, each Log Completed Block adds 1 hour, so 20 sessions reach exactly 20 hours. The summary figure reads "1h/wk · 60m weekly".
- The 35h track is unchanged (45-minute blocks).
- The setting travels to the learner in the feedback file.
- 231 automated checks pass in Chrome, Edge and WebKit.

## New learner (blank) (November 24, 2026)

Requested by Sam so another trainer can pilot the cockpit with a real learner.

- The Illustrative Learner Profile menu now starts with **New learner (blank)**. It gives a clean record: no sample notes, islands, delayed checks, error counts, hours, Life Audit, 7 Tools marks, routine ticks or recordings. The CEFR level, track and domain already chosen in the control bar are kept.
- Choosing it asks for confirmation first: "Starting a new learner clears the current program goal, intake, notes, islands, delayed checks, Life Audit, 7 Tools marks, weekly routine and recordings in this file."
- Reset keeps a blank learner blank. Export Dossier shows "Profile: New learner", and the first feedback file carries no sample data.
- The three sample profiles still work for demos.
- 222 automated checks pass in Chrome, Edge and WebKit.

## Phase 5: Voice recording, speech-to-text, upload and masking (November 23, 2026)

Plan, wording and decisions approved by Sam on November 23, 2026 (see `docs/review-phase-5.md`).

### B1 Voice recording
- **Record · Stop · Play · Delete · Download** in three places:
  - every Language Island (target 45 seconds)
  - the Fluency countdown (target = the countdown)
  - the Stage 2 changed task (target 60 seconds)
- Shows "Length 0:42 · Target 0:45", and how many seconds over the target.
- **"+ euh" / "+ hum"** buttons tally fillers while listening back, with Reset Count.
- **Fluency:** "Start recording with the countdown" records for exactly the countdown. The countdown waits until the microphone is recording, then both stop together.
- **One recording per place:** a new take replaces the old one. Delete asks for a second click.
- **Recordings stay in this browser only** (the browser's built-in storage), even after closing. They are never put in feedback files; learners use Download to send one.
- **Clear messages** if the microphone is blocked or recording isn't available (for example, inside Gemini Notebook).

### B2 Speech-to-text self-check (optional, off by default)
- **A switch at the top of module 03,** shown only in Chrome and Edge.
- **The first time it's turned on,** a notice explains that the browser sends the spoken audio to its online speech service (Google for Chrome, Microsoft for Edge). It only turns on after **Turn On**.
- **Check My Speech** appears on each Language Island and on the Substitution and Transformation drill sentences.
- It shows "What the browser heard" against the target, with missing and extra words highlighted, and listens for US English.
- **No pronunciation score:** a reminder says it is a guide only.

### B3 Document upload with masking (module 04, both views)
- **Upload .txt or .docx.** Word files are read inside the browser: no extra library, and nothing is uploaded anywhere.
  - Before replacing text already in the box, it asks first.
  - PDFs and unreadable files are refused with a clear message.
- **Mask Sensitive Details** shows a preview first, with every replacement highlighted and a count.
  - Emails become [EMAIL], phone numbers (French, UK and US formats) become [PHONE], and web links become [LINK].
  - Each listed name becomes [NAME 1], [NAME 2]…
  - Dates, amounts, percentages and times are left alone.
  - Changes apply only after **Apply Masking**.
- **The "Check before sharing" reminder is always visible.**

### Fixed along the way
- **Diagnostic Intake:** while a pause was being timed, the "Learner Resumes" button could occasionally ignore a click, because its text was being refreshed ten times a second. The intake countdown's Pause button had the same weakness. Both now only change their text when the label really changes.

### Checks
- 211 automated checks pass in Chrome, Edge and WebKit (Safari's engine), on two full runs in a row.
  - Recording is tested with a simulated microphone in Chrome and Edge.
  - Speech-to-text is tested with a simulated speech service.
  - The recording checks also passed three times in a row.
- Apart from the new controls, every original section is still pixel-identical to the original, except for the Phase 1 status wording.

### Still not included (Group C, as agreed)
- User accounts, a real trainer-only area, and notes that reach learners automatically. These need a server and a database, which brings GDPR obligations. The feedback files (A8) and the learner edition (A10) cover most of the need for now.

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
