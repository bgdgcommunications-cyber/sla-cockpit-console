# Roleplay Practice: notes for future fixes

Collected during the first live tests on November 29, 2026 (demo site: https://roleplay-practice-demo.netlify.app).
Nothing here is built yet. Each item needs Sam's approval before work starts.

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
17. Voice (later), Netlify paid plan with EU region (before a real launch).
