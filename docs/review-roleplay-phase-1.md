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
