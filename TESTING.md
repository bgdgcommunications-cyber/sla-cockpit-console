# Testing checklist

A plain-English list you can follow to check every feature yourself. Each phase adds a section.

**How to open the console:** in File Explorer, open the `sla-cockpit-console` folder, then the `dist` folder, and double-click `index.html`. It opens in your default browser.

**Starting fresh:** your changes are saved in the browser. To start again from the sample profile, use the **Reset** button (click it twice).

---

## Phase 1: Foundation fixes

### 0.1 Saving
1. Open the console.
2. Change **Target CEFR Level** to C1, click **Fluency** in module 01, and add a note in **Add Diagnostic Entry** (module 05), then click **Save Entry**.
3. Close the browser tab completely. Open `index.html` again.
4. ✅ CEFR is still C1, Fluency is still selected, and your note is still in the log.

### Profile switch confirmation
1. Choose a different person in **Illustrative Learner Profile**.
2. ✅ A bar appears: "Loading this profile replaces the current notes, islands and delayed checks with its samples."
3. Click **Cancel**. ✅ The bar disappears, the profile goes back, and your notes are untouched.
4. Choose the other person again and click **Load Profile**. ✅ Their sample notes, islands and checks appear.

### 0.2 Export Dossier
1. Click **Export Dossier**.
2. ✅ A file called `coaching_dossier_b2.txt` (or b1 / c1) downloads.
3. Open it. ✅ The date line shows today's date, and there are two new sections near the top: **PROGRAM GOAL (TOOL T1 NEEDS MATRIX)** and **DIAGNOSTIC INTAKE SUMMARY** (both "Not recorded yet." for now).

### 0.3 Real dates
1. ✅ The top-right corner shows today's date (for example "SESSION WORKBENCH · 23 NOV 2026").
2. In module 02, click **Stage 04**. ✅ The **Delay Window** options show the real dates 7 and 14 days from today.
3. Type a task name, keep **14 Days**, click **Schedule**.
4. ✅ The new check appears at the top of the scheduler, due exactly 14 days from today, with the status "Due in 14 days", and a green line confirms the date.
5. ✅ Add a diagnostic note: it is dated today.

### 0.4 Works offline
1. Turn off Wi-Fi (or unplug the network cable).
2. Open `index.html`.
3. ✅ Icons appear (for example the download arrow on Export Dossier), both charts in module 05 are drawn, and the headings use the same serif font as usual.
4. Turn Wi-Fi back on.

---

## Phase 2: Diagnostic Intake, Program Goal, Prompt Cue

### A1 Diagnostic Intake (Trainer Cockpit)
1. In the Trainer Cockpit, click **00 Diagnostic Intake** in the module links.
2. **Phase 01:** click **Start Timer** (it counts down from 03:00), then click **Syllable Timing**. ✅ It turns blue and says "Flagged".
3. **Phase 02:** ✅ The scenario card matches the CEFR level at the top (B2: "A Delayed Client Dashboard"). Move the sliders. Click **Learner Freezes**, wait a few seconds, then click **Learner Resumes**. ✅ "Longest pause" shows the seconds.
4. **Phase 03:** click **Reveal Target Answer** on Probe 1. ✅ "I made a decision yesterday." appears. Mark the probes, for example Not yet, Partly, Correct.
5. **Phase 04:** fill in the four fields. ✅ The same text appears in the Program Goal card at the top.
6. Click **Save Intake**.
   - ✅ A green line confirms the save.
   - ✅ A "Diagnostic Intake (15 min) · Baseline Intake" entry appears at the top of the Diagnostic Notes log (module 05).
   - ✅ The error-count chart rises for each flagged item.
   - ✅ **Save Intake** is now greyed out.
7. Click **Export Dossier**. ✅ The file shows the program goal and the intake summary.
8. Click **Student Portal**. ✅ Module 00 and its link are gone.

### A2 Program Goal
1. In the Trainer Cockpit, type in the four Program Goal boxes.
2. Switch to **Student Portal**. ✅ The goal shows as plain text that can't be edited.
3. Close and reopen the file. ✅ The goal is still there.

### A3 Prompt Cue and stage rules
1. In module 02, click **Stage 03**.
2. Click **Prompt Cue**. ✅ The panel flashes gold, a soft chime plays, and the 3.0s countdown starts. **Chime: Off** silences it.
3. Click **Self-repaired**.
   - ✅ The stage moves to 4.
   - ✅ A new check named "Delivery options brief (changed prompt, new listener)" appears at the top of the scheduler, due exactly 14 days from today.
4. Go back to Stage 03 and click **Needed a model**. ✅ A note is logged and you stay in Stage 3.
5. In the scheduler, click **Re-teach** on any check. ✅ A notice appears and the stage returns to 2.
6. In the **Student Portal**, Stage 03 shows only the 3-second timer, with no Prompt Cue or outcome buttons.

---

## Phase 3: Island Studio, 7 Tools, Metronome, Weekly Routine

### A4 Life Audit and island builder (module 03)
1. Scroll to **Life Audit (3 Business Days)**. Fill in Situation, Who With and What I Needed to Say, then click **Add to Life Audit**. ✅ The entry appears with today's date.
2. Click **Turn into Island**. ✅ The island builder fills in: topic = Situation, Tier 1 = What I Needed to Say.
3. Type something in **Tier 2**. ✅ The **Combined Passage** shows both tiers joined, with a sentence count.
4. Leave the bridge empty and click **Save Island**. ✅ A message asks for an interlocutor bridge question, and nothing is saved.
5. Type a bridge question and click **Save Island** again. ✅ The island is saved at the top of the list.
6. Type 7 short sentences across the tiers. ✅ A warning suggests 3–5 sentences, but you can still save.

### A5 The 7 Communication Tools (module 03)
1. In the Trainer Cockpit, click **☆ Focus this session** on one or two tools. ✅ They show "★ Session focus".
2. Switch to **Student Portal**. ✅ The starred tools show a "★ Session focus" badge. Tick **Practiced this week** on one.
3. Close and reopen the file. ✅ Both the stars and the tick are still there.

### A6 Rhythm Metronome (module 03)
1. Under the pattern drills, leave the speed at **60 bpm** and click **Start**. ✅ One click and one gold pulse per second.
2. Click **Sound: On** to switch it off. ✅ The pulse continues silently.
3. Move the slider. ✅ The speed changes straight away. Click **Stop**.

### A7 Weekly routine (Student Portal)
1. Switch to **Student Portal**. ✅ "This Week's Practice Routine" appears under the Program Goal. It doesn't appear in the Trainer Cockpit.
2. Tick two days. ✅ The progress shows "2 / 5 days done". Click a "Go to…" link: ✅ the page jumps to that module.
3. Close and reopen the file. ✅ Still ticked.
4. Click **Start New Week**. ✅ All ticks clear, including "Practiced this week" on the 7 Tools.

### A9 Wording
1. In the **Student Portal**, read the guidance strip in module 03. ✅ It says "Practice Recall", matching the island buttons.

---

## Phase 4: Feedback files and the learner edition

### A10 Learner edition
1. Open `dist/learner.html`.
   - ✅ There's no Trainer Cockpit button, no module 00, no Illustrative Learner Profile menu and no Reset button.
   - ✅ A welcome line asks the learner to import their trainer's feedback file.
2. ✅ It starts empty: no sample islands, notes or checks.
3. In module 05, type a note in **Add Self-Evaluation Note** and click **Save Note**. ✅ It appears in the log, tagged "Self-Evaluation".
4. Open `dist/index.html` in the same browser. ✅ The learner's note isn't there: each file keeps its own data.

### A8 Feedback file exchange (best done with two different browsers, e.g. Chrome and Edge)
1. In `index.html` (Trainer Cockpit), fill in the Program Goal and add a note. Then click **Export Feedback for Learner**. ✅ A file named `feedback-for-learner_<today's date>.json` downloads.
2. In another browser, open `learner.html` and add a self-evaluation note of your own.
3. Click **Import Feedback** and choose the file.
   - ✅ "Review before importing" lists what will change.
   - Click **Apply Feedback**. ✅ Your goal and notes appear, the learner's own note is still there, and "Last feedback imported: <date>" shows.
4. Still in `learner.html`:
   - add a Life Audit entry and an island
   - tick a routine day and a tool
   - click **Export Practice File**
5. Back in `index.html`, click **Import Practice File** and choose that file.
   - ✅ The review lists the learner's drafts, Life Audit, notes and routine.
   - Click **Apply Practice File**. ✅ The learner's island appears marked **Draft**, and their self-evaluation note is in your log.
6. Try importing the wrong kind of file. ✅ A clear message explains, and nothing changes.

---

## Phase 5: Voice recording, speech-to-text, upload and masking

### B1 Voice recording (use a real microphone)
1. On the first Language Island, click **Record**. ✅ The browser asks for the microphone the first time; allow it. "Recording… 0:01" counts up.
2. Speak for a few seconds, then click **Stop**.
   - ✅ "Length 0:05 · Target 0:45" appears.
   - Click **Play**: ✅ you hear yourself.
3. Click **+ euh** twice and **+ hum** once. ✅ "euh: 2 · hum: 1".
4. Click **Download**. ✅ A sound file named after the island downloads, and it plays on your computer.
5. Close and reopen the file. ✅ The recording is still there.
6. Click **Delete**, then **Confirm Delete**. ✅ It's gone.
7. In module 01, choose **Fluency**, tick **Start recording with the countdown**, choose **45s** and click **Start Timer**. ✅ Recording starts with the countdown and stops by itself at 00:00.
8. In module 02, **Stage 02**: record an answer to the changed task. ✅ The target is 1:00.

### B2 Speech-to-text self-check (Chrome or Edge, online)
1. At the top of module 03, click **Speech-to-text self-check: Off**.
   - ✅ A notice explains where the audio goes.
   - Click **Cancel** first: ✅ it stays off. Click it again, then **Turn On**.
2. On a Language Island, click **Check My Speech** and read the passage aloud, then click **Stop**. ✅ "What the browser heard" appears, with any missing or extra words highlighted.
3. In **Transform**, read the target sentence with a deliberate mistake (e.g. "We analyzed carefully the budget"). ✅ The misplaced word is highlighted.
4. Open the file in Firefox or Safari. ✅ The switch doesn't appear.

### B3 Upload and masking (module 04)
1. Click **Upload .txt or .docx** and choose a Word document. ✅ Its text appears in the box (you're asked first if the box already has text).
2. Try a PDF. ✅ A message explains that PDFs aren't supported.
3. Paste a text containing an email, a phone number, a web link and a client name. Click **Mask Sensitive Details** and type the client name in the names box.
   - ✅ The preview highlights [EMAIL], [PHONE], [LINK] and [NAME 1], with a count.
   - ✅ Nothing changes in the box until you click **Apply Masking**.
4. ✅ The "Check before sharing" reminder is always visible under the box. Always read the masked text before sending it.

---

## New learner (blank)
1. In the Trainer Cockpit, set the **CEFR level** and **track** for your learner. Then choose **New learner (blank)** in Illustrative Learner Profile and click **Load Profile**.
2. ✅ No islands, notes or delayed checks; 0.0h completed; an empty Program Goal. The CEFR level and track you chose are kept.
3. Close and reopen the file. ✅ Still blank (plus anything you've added since).

---

## Session length (20h track)
1. In module 05, set **Session Length** to **60 minutes**. ✅ The summary figure reads "… · 1h/wk · 60m weekly".
2. Click **Log Completed Block**. ✅ The hours go up by 1.0.

## Roleplay Practice results (Trainer Cockpit)
1. Click **Import Roleplay Results** and choose a results file downloaded from the Roleplay Practice app. ✅ "Roleplay imported: [title]." and the **Completed Roleplays** panel appears.
2. Open the entry. ✅ How it went, Things to work on, the trainer note and the full transcript are shown.
3. Import the same file again. ✅ "This roleplay is already in Completed Roleplays."
4. Click **Remove**, then **Confirm Remove**. ✅ The entry disappears; with none left, the panel is hidden.

---

## Roleplay Practice v2: speaking and the November 29 fixes
Use the test address **https://roleplay-v2--roleplay-practice-demo.netlify.app** until the update goes live.
1. **Speak** (laptop): start a roleplay, click **Speak**, allow the microphone, say one or two sentences with a deliberate mistake, click **Stop Recording**. ✅ Your words appear in the box, mistake included; nothing is sent until you click **Send**. ✅ Your message shows a **Spoken** tag.
2. **Speak** for over a minute. ✅ Recording stops by itself at 0:00 and the words appear.
3. **Listen** on a character message. ✅ You hear the character (female or male voice to match the card); slightly slower at B1. Click again while it plays: ✅ it stops.
3b. **Read replies aloud** (the check box above the buttons). ✅ Ticked by default: the opening line plays when you click Start Roleplay, and every new reply plays by itself. Untick it: ✅ automatic playback stops, and it stays unticked after reloading the page.
3c. **Hear My Recording.** After Speak, ✅ a Hear My Recording button appears next to Speak and plays your own voice. After Send, ✅ the same button is under your message. After Start Again or reloading the page, ✅ the recordings are gone.
4. **Undo My Last Message.** ✅ Your last message and the reply disappear; your text is back in the box.
5. **Say That More Simply.** ✅ The simpler version appears and is visible on screen; the button stays unavailable until the character replies again.
6. **Log Out** (top right). ✅ With an undownloaded roleplay, it asks first; then the access code screen appears.
7. A ready-made card. ✅ "YOU ARE" is followed by the role, without a second "You are".
8. Feedback after a spoken roleplay. ✅ No comments on spelling or punctuation in spoken messages; the B2/C1 character asked at least one extra question before agreeing.
9. **Trainer mode → Edit Scenario.** ✅ A **Character's voice** choice; the learner link keeps it.
10. **Phone (iPhone and Android):** Speak and Listen. On iPhone, Listen must play after a tap.
11. **Firefox and Safari:** Speak and Listen (Safari records in a different format, which is sent as M4A).
12. **Cockpit (Student Portal):** ✅ **Practice a Roleplay** opens the demo at the learner's level.
13. Next day: Google AI Studio **Usage/Spend** for the real cost of a spoken roleplay.

---

## Checks only you can do

The automated checks can't cover these, so please try them by hand:
- **Firefox:** open both files and try a few checks from each phase. Its test build would not start on this computer.
- **Safari on a Mac or iPhone/iPad:**
  - saving
  - Export Dossier
  - the feedback files
  - **voice recording**, which saves a different audio format but should play and download normally
- **Your real microphone and speakers:** the recording quality, the Prompt Cue chime and the metronome click (volume and tone).
- **The real speech service:** how well it understands your learners' accents.
- **The hosted version** (once you choose Netlify): open the link and repeat the Phase 1 saving check. On a hosted page the microphone works the same way.
- **Before any demo (setup checks):** the Gemini project shows the paid tier in Google AI Studio; a spending cap and budget alert are set in Google Cloud; each organization has its own long access code in `ROLEPLAY_ACCESS_CODES`; the trainer code is set. A whole room shares one internet address: the app allows 120 requests a minute from one address (about 25 learners at once).
- **Roleplay Practice with the real Gemini AI** (once the key and access code are set up): create a scenario at each level, have a full conversation, try Say That More Simply and Give Me a Hint, get feedback, then print it (or save as PDF) and download the results.
- **Inside Gemini Notebook,** if you still use it: saving and Export Dossier should work there; the microphone may be blocked.

---

### Browsers
Repeat a few of the checks above in each browser you or your learners use. Automated checks already passed in **Chrome**, **Edge** and **Safari's engine (WebKit)**. **Firefox** could not be tested automatically on this computer, so please try it by hand if your learners use Firefox. On a Mac, try **Safari** by hand as well.
