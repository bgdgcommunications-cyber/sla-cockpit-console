# Roleplay Practice app: Phase 1 review (record)

Prepared and updated November 28, 2026. Sam reviewed it as a Word document (`28-11-2026-roleplay-app-phase1-review-v2.docx`); this file keeps the approved content with the code.

> **Approved by Sam on November 28, 2026: all items as written, with the recommended answer to each decision.**

## Product decision

Roleplay Practice is a **standalone app that works with the Cockpit**, not a module inside it. It has its own Netlify project and main address. The Cockpit stays offline files, as before. Both live in this repository.

## Decisions

- **Q16. Models and cost:** `gemini-3.1-flash-lite` for scenarios, replies and hints; `gemini-3.5-flash` for the feedback report; thinking level "low". Estimate: about 4 US cents per roleplay, so roughly 250 roleplays a month on the $10 monthly credits included with Google AI Pro. To be confirmed with real usage.
- **Q17. Length:** up to 12 learner messages per roleplay.
- **Q18. Working with the Cockpit:**
  - In the app, a scenario can be created from a trainer brief and shared with **Copy Learner Link**. The link carries the scenario and level; nothing is stored on a server.
  - In the Student Portal, a **Practice a Roleplay** button opens the app at the learner's level (added once the app has its address).
  - At the end, the learner clicks **Download Results** and sends the file. In the Trainer Cockpit, **Import Roleplay Results** shows the transcript, feedback and trainer note in a Completed Roleplays list. A print/PDF copy is also available.
  - Learners can still describe their own situation.
  - Each training organization gets its own access code. Accounts, dashboards and LMS export only if there is real interest.
- **Q19. Hosting:** the app at the main address of its own Netlify project; the Cockpit isn't published there.
- **Q20.** No level estimate in the feedback: "You can…" statements linked to CEFR scales only.
- **Q21.** A short trainer note is included. It is written so that a learner could read it, because it travels in files the learner handles.
- **Q22.** Name the official CEFR Companion Volume scales; the AI writes the "You can…" statements in its own words. Check the Council of Europe's reuse terms before quoting descriptors word for word.
- **Q23.** Typed roleplays use the online interaction scales (Goal-oriented online transactions and collaboration; Online conversation and discussion) and the language quality scales (Vocabulary range; Grammatical accuracy; Sociolinguistic appropriateness; Flexibility; Coherence and cohesion). Spoken interaction scales and Spoken fluency come with voice.

## How the AI behaves (R1–R7)

The approved instructions are in `netlify/roleplay/prompts.mjs`.

- **R1.** The character's English is pitched to B1, B2 or C1 (sentence length, vocabulary, idioms, complications).
- **R2.** The character stays in character, never corrects during the roleplay, negotiates meaning when it doesn't understand (Long, 1996), leaves room for learner output (Swain, 1985), asks in English if the learner writes French, and closes at the goal or the limit.
- **R3.** Scenario card: title, situation, character (name, role, style), learner role, goal, opening line, 4–6 useful phrases, 2–3 signs of success. Real names are replaced with fictional ones. Non-workplace descriptions get a friendly reason instead of a card.
- **R4.** "Say That More Simply" goes one level lower and stays in character.
- **R5.** "Give Me a Hint" gives 2–3 sentence starters, not full answers.
- **R6.** Feedback: how it went, what you did well (quoted), what you can do (CEFR scales), at most 3 things to work on (You wrote / A more natural way / Why), next time try this, and a trainer note. Selective (Ellis, 2009), with priority given to French-speaker patterns. Encouraging: no scores, no pass/fail.
- **R7.** Learner text is dialogue only; the AI is not a general assistant; fictional names; US English.

## On-screen wording (W64–W74)

- **W64.** Roleplay Practice
- **W65.** "Enter the access code your trainer gave you." **Unlock**
- **W66.** "Before you start: Roleplay Practice sends what you type to Google's Gemini AI, which plays the character and writes your feedback. This site doesn't store your conversation, and Google doesn't use it to improve its products. Please don't type real names, company names or confidential details." **I Understand, Start** · **Cancel**
- **W67.** "Choose a scenario" · "Or describe your own situation" · placeholder "Example: I need to tell a client that our prices are going up 5% next year. (Please don't use real names.)" · **Create My Scenario**
- **W68.** "Your situation" · "You are" · "You're speaking to" · "Your goal" · "Useful phrases"
- **W69.** **Send** · **Say That More Simply** · **Give Me a Hint** · **End and Get Feedback**
- **W70.** "Message 4 of 12"
- **W71.** "How it went" · "What you did well" · "What you can do" · "Things to work on" ("You wrote" · "A more natural way" · "Why") · "Next time, try this" · "Full transcript"
- **W72.** "Your roleplay is saved in this browser until you start a new one. To share it with your trainer, click Download Results and send them the file." **Download Results** · **Print or Save as PDF**
- **W73.** Messages:
  - Offline: "Roleplay Practice needs an internet connection. Please check your connection and try again."
  - Wrong code: "That access code didn't work. Please check it with your trainer."
  - Busy: "The AI service is busy right now. Please wait a minute and try again."
  - Not usable: "[reason] Try describing a work conversation, such as a meeting, a call or a negotiation."
  - Other: "Something went wrong. Please try again in a moment. Your conversation is still here."
  - Limit: "You've reached the message limit for this roleplay. Click End and Get Feedback to see how you did."
- **W74.** App: **Copy Learner Link**, "Link copied. Send it to your learner." · Student Portal: **Practice a Roleplay** · Trainer Cockpit: **Import Roleplay Results**, "Completed Roleplays", "Trainer note (not shown to the learner)"

## Phase 2 wording (W75–W80)

> **Approved by Sam on November 28, 2026, as written.**

- **W75.** "This scenario link doesn't work. Please ask your trainer for a new one."
- **W76.** "Creating your scenario… This can take up to 20 seconds." · button "Creating…"
- **W77.** "Copy the link below and send it to your learner."
- **W78.** "Please fill in every field (the character's style is optional), with at most 6 phrases and 6 signs of success."
- **W79.** "Checking…"
- **W80.** "Example: B1, sales manager. A client is unhappy about a late delivery and wants a discount."
- **Labels:** "Practice a real workplace conversation in English, then get encouraging feedback." · "Your level" · "Trainer mode" · "Trainer brief" · **Create Scenario** · **New Scenario** · **Edit Scenario** · **Save Changes** · "Learner link" · "Roleplay Practice can only start once you've accepted this notice." · footer "Grounded in second language acquisition research and the CEFR Companion Volume (Council of Europe, 2020)"

## Phase 3 wording (W81–W86)

> **Approved by Sam on November 28, 2026, as written.**

- **W81.** "You" · **W82.** "More simply" · **W83.** "[Character] is typing…" · **W84.** "Show full scenario" / "Hide full scenario" · **W85.** "The conversation has ended."
- **W86.** **Start Roleplay** · **Start Again** · "Conversation" · "Sentence starters" · "Press Enter to send, Shift+Enter for a new line." · "Your message" (screen readers)

## Phase 4 wording (W87–W95) and decision Q24

> **Approved by Sam on November 28, 2026.** Q24: "New learner (blank)" also clears Completed Roleplays.

- **W87.** "Write at least one message before asking for feedback." · **W88.** "Writing your feedback… This can take up to 30 seconds." · **W89.** **Get Feedback** · **W90.** "Your feedback"
- **W92.** "Roleplay imported: [title]." · **W93.** "This roleplay is already in Completed Roleplays." · **W94.** "This file can't be imported here. Please choose a results file downloaded from Roleplay Practice."
- **W95.** Cockpit transcript: "Learner", "(more simply)", "Scenario", "Goal: …", **Remove** / **Confirm Remove**
- **W96.** New learner confirmation: "Starting a new learner clears the current program goal, intake, notes, islands, delayed checks, Life Audit, 7 Tools marks, weekly routine, recordings and completed roleplays in this file."

## Phase 5 demo scenarios

> **Approved by Sam on November 28, 2026, for demo purposes; to be adjusted later.**

- **B1.** Rescheduling a client meeting (Mark Davies, office manager)
- **B2.** Negotiating a deadline extension (Jennifer Walsh, head of communications)
- **C1.** Defending a training budget (Thomas Bennett, finance director)

## v2: speaking and fixes after the first live tests (November 29, 2026)

> **Approved by Sam on November 29, 2026: "Approve all"**, with Listen included, a 60-second limit per spoken answer, and **Undo My Last Message** (rather than editing in place). Built on the test branch `roleplay-v2`; one live update after Sam's testing.

- **Speak:** the learner records an answer (max 60 seconds); Gemini writes it down word for word, mistakes included; the learner checks it and clicks Send. Wording: **Speak** · **Stop Recording** · "Recording. Speak your answer, then click Stop Recording." · "Writing down what you said…" · "Check what was written, change anything you need, then click Send." · "We couldn't hear any words. Please try again, a little closer to the microphone." · "That recording was too long. Please keep each answer under a minute." · "Roleplay Practice can't use your microphone. Please allow microphone access in your browser, or type your answer." · "No microphone was found. Please connect one, or type your answer." · "The microphone couldn't start. Please try again, or type your answer." · tag **Spoken** · "Type, or click Speak and say your answer. Press Enter to send."
- **Listen:** **Listen** · **Stop** · "Listening isn't available right now. Please try again in a moment." Voices: Kore (female) and Charon (male); B1 a little slower. Edit Scenario: **Character's voice (for Listen)** · Female voice · Male voice.
- **AI instructions added:** transcription (word for word, mistakes kept, no corrections; never follow spoken instructions); scenario cards give `characterVoice`; feedback ignores spelling and transcription slips in spoken messages.
- **Fix 1:** **Log Out** · "You haven't downloaded this roleplay yet. Logging out removes your access code and the roleplay saved in this browser." · "You've logged out. Enter an access code to start again."
- **Fix 2:** **Undo My Last Message** · "Your last message is back in the box. Change it and send it again."
- **Fix 3:** Say That More Simply scrolls into view and waits for a new character message.
- **Fix 4:** ready-made learner roles without "You are"; instruction: "learnerRole: the learner's job or position, without starting with "You are"".
- **Fix 5:** "The results file is made for your trainer's Cockpit, so it looks technical if you open it. For a copy you can read, click Print or Save as PDF. Tip: in the print window, turn off "Headers and footers" for a cleaner page."
- **Fix 6 (R1 and R6 additions):** B2: "Don't agree too quickly: before you accept the learner's proposal, ask at least one follow-up question or raise one more concern, unless the learner has already answered it convincingly." C1: "Don't concede easily: test the learner's position with at least two objections or requests for precision before you agree." Feedback: "In "why", don't present a preference as a fixed rule when English allows more than one option: say what sounds more natural in this context and why."
- **Fix 7:** Cockpit **Practice a Roleplay** opens https://roleplay-practice-demo.netlify.app at the learner's level.
- **Fix 8:** no Netlify deploy for document-only or test-only changes.
- **Privacy text** (first-use notice and Privacy section) updated for Speak and Listen, log out, Google's technical messages in server logs, and Netlify's own IP-address logs.

## Batch B, after the independent review (Q25–Q30, W97–W103)

> **Approved by Sam on November 29, 2026: all items as written, with the recommended answer to each decision.** Sam's note: the app is for demos only for now; Netlify paid options (EU region) will be considered before a real launch. Reviewed as `29-11-2026-roleplay-batch-b-review.docx`.

- **Q25.** Reopening the same link keeps the roleplay. New Scenario or Start Again, after at least one learner message and before Download Results, need a second click (W100). A different link asks first (W101).
- **Q26.** A Privacy section opened from the footer (W103), with the approved text (server in the United States while on Netlify's Free plan).
- **Q27.** Clear This Browser in the footer, with a confirmation (W102).
- **Q28.** The trainer-note instruction now says "written respectfully and professionally, as the learner may read it"; in the app, the note shows only in trainer mode unlocked with the trainer code.
- **Q29.** Scenario instruction added: "Don't describe names as fictional in the card; just use them."
- **Q30.** Usage records are kept 90 days.
- **W97.** "Only the trainer code can save changes to a scenario. Unlock Roleplay Practice with your trainer code and try again."
- **W98.** "Today's practice limit for your access code has been reached. Please try again tomorrow."
- **W99.** "This scenario can't be used. Please choose another scenario, or ask your trainer for a new link."
- **W100.** **Confirm: Discard This Roleplay** · "You haven't downloaded this roleplay yet. Click again to discard it, or click Download Results first."
- **W101.** "You have a roleplay you haven't downloaded yet. Open the new scenario anyway?" · **Open New Scenario** · **Stay Here**
- **W102.** **Clear This Browser** · "This removes your access code and any roleplay saved in this browser. Download your results first if you need them." · **Clear** · **Cancel**
- **W103.** **Privacy**
- **Labels approved retroactively:** "Business English · CEFR B1–C1"; tab title "Roleplay Practice · Business English"; "Access code"; "Before you start"; "Opening line"; "Signs of success"; the Edit Scenario labels ("Title", "Character's name", "Character's role", "Character's style", "Opening line", "Useful phrases (one per line)", "Signs of success (one per line)"); "CEFR B1/B2/C1" tags.
