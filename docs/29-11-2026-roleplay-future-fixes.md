# Roleplay Practice: notes for future fixes

Collected during the first live tests on November 29, 2026 (demo site: https://roleplay-practice-demo.netlify.app).
Each item needs Sam's approval before work starts.

**Update, November 29, 2026 (v2, test branch `roleplay-v2`):** done: items 1, 2, 3, 4, 5, 7, 8, 10, 13, the Cockpit address in 15 (the merge into `main` waits for Sam's testing), the privacy-text part of 14 (the formal GDPR review is still to do), and **Option 1 of the speaking upgrade, with the Listen button**. Still open: 6, 9, 11, 12, 16, 17, the merge, and Options 2–3 of the speaking upgrade.

## Requested by Sam

1. **Log Out button.** An easy way to sign out (learner or trainer) without using Clear This Browser in the footer.
2. **Go back after a mistake.** A way to undo the last message (or edit it) and continue, instead of starting the whole roleplay again.
3. **Say That More Simply: check it's clear.** Sam wasn't sure it worked, especially before the first answer (on the opening line). In the B2 test of 4:23 PM it did add a simpler version of the last message. To check: what happens on the opening line, and whether the simpler version is easy enough to notice. Not a priority.

## Found during the tests

4. **Repeated "You are"** on the three ready-made scenario cards ("YOU ARE: You are a project coordinator…").
5. **Download Results looks technical** (it's a data file for the Cockpit). Add a line: "Send this file to your trainer. Use Print / PDF for a copy to read."
6. **Trainer note in the learner's results file.** Hidden on screen, but readable in the downloaded file. Consider removing it from learner downloads before a real launch.
7. **Characters agree too quickly at B2 and C1.** Sarah (B2) agreed after three exchanges; one more objection would give better practice.
8. **Feedback explanations can be too absolute** (for example, "investment is usually uncountable"). Soften the wording in the instructions.
9. **French-speaking learners assumed.** The instructions mention French-speaker patterns. Organizations with other first languages would need a setting.
10. **Print tip:** untick "Headers and footers" in the print window to remove the date and web address. Could be shown next to Print / PDF.

## Netlify credits (Free plan: 300 credits a month)

11. Every update published to the live site (a "production deploy") uses 15 credits, including a redeploy after changing a setting. Group changes into one update.
12. Possible setup after merging into `main`: make `main` the live branch and test changes on a separate branch first. Netlify lists branch deploys as free.
13. Possible: skip a new deploy when only documents change (for example, this file).

## Privacy text (before a real launch)

14. The privacy notice says the server logs record only technical error codes. Since November 29, 2026 they can also include Google's short technical error message (about the request format, not the conversation). Netlify's own request logs also record the visitor's IP address and approximate location. Update the text, as part of the formal GDPR review.

## Still open from earlier

15. Put the app's address in the Cockpit (`ROLEPLAY_APP_URL`) so "Practice a Roleplay" appears, then merge `roleplay-module` into `main`.
16. Manual checks in Firefox and Safari.
17. Netlify paid plan with EU region (before a real launch).

## Upgrade: speaking instead of typing (requested by Sam, November 29, 2026)

Goal: learners speak their answers (laptop microphone first, phones later), as agreed at the start ("text first, voice later"). Text stays available as an option.

### Three possible levels

**Option 1: Speak instead of type (recommended first step).**
- A microphone button next to the message box. The learner speaks; the recording goes to our server, and Gemini writes down exactly what was said, mistakes included.
- The words appear in the message box. The learner can check or correct them, then clicks Send. Seeing what the AI understood also helps learners notice their own errors.
- The character still answers in text, with an optional **Listen** button that reads the answer aloud (Gemini text-to-speech, which offers a choice of voices).
- Everything else stays the same: transcript, hints, feedback, results file, Cockpit import.
- Not recommended: the browser's own speech recognition. It isn't available in Firefox, and in Chrome the audio is sent to a speech server anyway. It may also tidy up learners' mistakes, which hides what the feedback needs to see.

**Option 2: Listen and speak.** Option 1, plus the character's answers are spoken automatically, with a slower voice option for B1.

**Option 3: Live phone-call style.** Real-time, two-way voice with Gemini's Live API, closest to a real phone call. The browser connects directly to Google with a short-lived token from our server, so the API key stays private. Larger build, higher cost, and parts of it (the Live models and short-lived tokens) were in preview at the time of writing. Best kept for after the demo has proved interest.

### What any option needs

- **Decisions from Sam:** which option; maximum length per spoken answer (for example 60–90 seconds); character voice on or off by default; whether text typing stays visible (recommended: yes).
- **Privacy:** voice recordings are personal data. The privacy notice must say that audio is sent to Google for processing and isn't stored by us. Ask for microphone permission with a clear explanation. Include in the formal GDPR review (EU region).
- **Technical limits:** a Netlify function request is limited to about 6 MB, so each recording is kept short and compressed. Check the function time limit for longer answers.
- **Feedback:** decide whether to add comments on spoken fluency. Pronunciation feedback should be tested carefully before it's promised to organizations.
- **Cost:** Gemini counts audio as tokens (about 32 tokens per second of speech in Google's documentation), plus the cost of spoken replies if Listen is used. Estimate and check against the Google spend cap before demos.
- **Testing:** Chrome, Edge, Firefox and Safari on laptops; iPhone and Android phones; different accents and background noise.
- **Netlify credits:** build and test on a separate branch, then publish once.
- **Model names:** Google's audio and voice models change often. Check the current ones at build time.

### Suggested order of work

1. Sam approves the option and the decisions above.
2. Build Option 1 (with the Listen button) on a separate branch, with automatic checks.
3. Sam tests on his laptop and phone; adjust.
4. Update the privacy notice, user guide and changelog.
5. One update to the live demo site.

### Notes from Sam's second voice test (November 29, 2026)

18. **Replay my own recording:** *Done on the test branch (November 29, 2026): Hear My Recording, kept in the page's memory only.* a learner could not play back their own recording. There was no Listen button for the learner's messages, before or after sending. Recordings are deliberately never stored (privacy), so replay would need to keep the audio in the browser's memory only, for the current session, and be dropped at Log Out or Start Again. Decide with the privacy notice.
19. **Character voice:** Sam confirmed the voice itself is fine. What felt unnatural was having to press Listen for each reply, which is what the automatic option (item 20) addresses. Other voices are not needed for now.
20. **Speaker plays automatically:** *Done on the test branch (November 29, 2026): on by default, as Sam chose; the learner's choice is remembered in the browser.* a "Read replies aloud" check box was added on the test branch (off by default). Decide after Sam's next test whether it should be on by default.

### Notes from Sam's third test (November 29, 2026): audio works well for both Speak and Listen

21. **More voices and accents:** let the trainer choose among several voices and accents (for example British, American, Australian, Indian English) per character. Check which Google voices and accent instructions are available at build time.
22. **Preparation notes beside the conversation:** on wide screens, show the preparation card (goal, useful phrases, hints) next to the conversation box instead of above it, so learners can review it while talking. Keep the current layout on phones.
