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

### Browsers
Repeat a few of the checks above in each browser you or your learners use. Automated checks already passed in **Chrome**, **Edge** and **Safari's engine (WebKit)**. **Firefox** could not be tested automatically on this computer, so please try it by hand if your learners use Firefox. On a Mac, try **Safari** by hand as well.
