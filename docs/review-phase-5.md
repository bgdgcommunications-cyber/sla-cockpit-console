# For your review: Phase 5 plan (B1 Recording, B2 Speech-to-text, B3 Upload and masking)

Prepared November 23, 2026.

> **Approved by Sam on November 23, 2026: all items as written, with the recommended answer to each decision.** Q10: 45-second island target, 60-second Stage 2 target. Q11: one recording per place. Q12: the speech-to-text switch sits at the top of module 03. Q13: US English. Q14: ask before replacing text in the box. Q15: masking in both views.

**How to reply:** "Approve all", or list the numbers you want changed. Decisions Q10–Q15 each have a recommendation.

---

## Part 1: Plan

### B1 Voice recording
- **Three places,** in both the Trainer Cockpit and the Student Portal:
  - every Language Island card
  - the Fluency countdown (module 01, Fluency mode)
  - the Stage 2 changed task (module 02)
- **Controls:** Record · Stop · Play · Delete · Download, a running clock while recording, and the length compared with a target.
- **Filler tally:** "+ euh" and "+ hum" buttons count fillers while listening back, with a reset.
- **Fluency countdown:** an optional "Start recording with the countdown" tick box. When ticked, Start Timer also starts recording, and recording stops when the countdown ends.
- **Storage:** recordings are kept **in this browser only**, using the browser's built-in storage for larger files. They are never put in the feedback or practice files (too large). Learners use **Download** to send a recording to you.
- **Browser behavior:**
  - Each browser asks for microphone permission the first time.
  - Safari saves a different audio format, which still plays and downloads normally.
  - Inside Gemini Notebook, the microphone may be blocked; a clear message says so.
- **Delete** asks for a second click to confirm, like Reset.
- **❓ Q10. Target lengths.** Fluency uses its countdown (45, 60 or 90 seconds). Recommended:
  - **45 seconds** for a Language Island (3–5 sentences said at a steady pace)
  - **60 seconds** for the Stage 2 changed task
- **❓ Q11. How many recordings are kept?** Recommended: **one per place**, so a new recording replaces the previous one. It keeps things simple; learners can download any recording they want to keep.

### B2 Speech-to-text self-check (optional, off by default)
- **A switch**, shown only in Chrome and Edge and hidden in other browsers, as you specified.
- **The first time it is turned on,** a clear notice explains that the browser sends the spoken audio to its online speech service: Google for Chrome, Microsoft for Edge. It turns on only after **Turn On** is clicked.
- **When on,** a **Check My Speech** button appears:
  - on each Language Island
  - on the Transformation drill target
  - on the Substitution drill sentence
- **After speaking,** the console shows "What the browser heard" next to the target. Missing words are highlighted in the target, and extra words in what was heard. There is no pronunciation score, and a reminder says the result is a guide only.
- **❓ Q12. Where should the switch live?** Recommended: at the **top of module 03**, where the islands and drills are. The alternative is a separate settings row under the control bar.
- **❓ Q13. Which English should the browser listen for?** Recommended: **US English**, matching the console's spelling. The alternative is British English.

### B3 Document upload with masking (module 04)
- **Upload .txt or .docx** next to the workplace text box. The document's text goes into the box.
  - Word files are read inside the browser, with no extra library and nothing uploaded anywhere.
  - PDFs are refused with a short explanation.
- **❓ Q14. What if the box already has text?** Recommended: **ask first** ("Replace the text in the box with this document?"), rather than replacing silently.
- **Mask Sensitive Details** opens a preview:
  - **Replaced automatically:** emails → [EMAIL], phone numbers → [PHONE], web links → [LINK].
  - **Names:** the user types a list (company, client, people), and each name becomes [NAME 1], [NAME 2], and so on, everywhere it appears.
  - Every replacement is highlighted in the preview, with a count. Changes apply only after **Apply Masking**.
- **A "Check before sharing" reminder stays visible** under the text box at all times, because masking can't catch everything.
- **❓ Q15. Should masking also be available to you in the Trainer Cockpit,** or only in the Student Portal? Recommended: **both**. Learners mask before sending, and you can mask anything a learner pasted in during a session.

### Testing
- Recording is tested in Chrome and Edge with a simulated microphone: record, play, length, delete, download, and survival after a reload.
- Speech-to-text is tested with a simulated speech service, since the real one can't be automated.
- Masking is tested on sample emails, French and US phone numbers, links and names, plus things that must **not** be masked, such as dates, amounts and percentages.
- **What I can't test:** your real microphone and Safari on a Mac. TESTING.md will list those manual checks.

---

## Part 2: New on-screen wording

### B1 Recording
- **W46. Buttons:** **Record** · **Stop** · **Play** · **Delete** (then **Confirm Delete**) · **Download**
- **W47. While recording:** "Recording… 0:12"
- **W48. Length line:** "Length 0:42 · Target 0:45" (when over the target: "Length 0:52 · Target 0:45 · 7 seconds over")
- **W49. Filler tally:** **+ euh** · **+ hum** · "euh: 3 · hum: 1" · **Reset Count**
- **W50. Fluency tick box:** "Start recording with the countdown"
- **W51. Storage note:** "Recordings stay in this browser only. Use Download to send one to your trainer."
- **W52. Messages:**
  - Microphone blocked: "Microphone access was blocked. Allow the microphone for this page in your browser settings, then try again."
  - Recording not available: "Recording isn't available here. Open the console in Chrome, Edge, Firefox or Safari, from a hosted page or a downloaded file."
- **W53. Download file names:** `island_<topic>_2026-11-23.webm` (`.m4a` from Safari) · `fluency_2026-11-23.webm` · `changed-task_2026-11-23.webm`

### B2 Speech-to-text
- **W54. Switch:** "Speech-to-text self-check: Off" / "…: On"
- **W55. First-use notice:** "Before you turn this on: when you use the speech check, your browser sends your voice to its online speech service (Google for Chrome, Microsoft for Edge) to turn it into text. Nothing else leaves your computer. The result is a guide only, because recognition of accented speech varies." Buttons: **Turn On** · **Cancel**
- **W56. Check button:** **Check My Speech**, which changes to "Listening… speak now" and **Stop**
- **W57. Result labels:**
  - "What the browser heard:"
  - Highlight legend: "Missing" · "Extra"
  - Reminder: "A guide only, not a pronunciation score."
- **W58. Messages:**
  - "The speech check didn't hear anything. Check your microphone and try again."
  - "The speech check needs an internet connection."

### B3 Upload and masking
- **W59. Button:** **Upload .txt or .docx**
- **W60. Replace question:** "Replace the text in the box with this document?" **Replace** · **Cancel**
- **W61. Messages:**
  - "PDF files aren't supported. Save the document as .docx or .txt, or copy and paste the text."
  - "This file couldn't be read. Please upload a .txt or .docx file, or paste the text."
- **W62. Masking:**
  - Button: **Mask Sensitive Details**
  - Panel title: "Masking Preview"
  - Field: "Names to mask (company, client, people), separated by commas"
  - Summary line: "2 emails, 1 phone number, 1 link and 3 names will be replaced."
  - Buttons: **Apply Masking** · **Cancel**
- **W63. Reminder** (always visible): "Check before sharing: masking finds emails, phone numbers, web links and the names you list. It can miss other details, such as figures, project names or addresses."
