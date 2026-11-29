    // =========================================================================
    // ROLEPLAY PRACTICE: feedback report, results file and printing (Phase 4)
    // Report headings are the approved W71; saving line and buttons are W72.
    // The results file is read by the Cockpit (Import Roleplay Results).
    // =========================================================================
    const RP_RESULTS_FORMAT = `roleplay-practice-results`;
    const RP_RESULTS_VERSION = 1;

    // Wording added in Phase 4 (W87–W90), approved by Sam on November 28, 2026.
    const RP_FEEDBACK_TEXT = {
      needMessage: `Write at least one message before asking for feedback.`,          // W87
      writing: `Writing your feedback… This can take up to 30 seconds.`,             // W88
      heading: `Your feedback`                                                        // W90
      // W89: the "Get Feedback" button (retry), in roleplay.html
      // W91: "Trainer note (not shown to the learner)" uses the approved W74 label
    };

    async function rpRequestFeedback() {
      const conv = rpState.conversation;
      if (!conv || !conv.ended || conv.feedback || rpBusy) return;
      rpShowStatus(RP_FEEDBACK_TEXT.writing, `working`);
      rpSetBusy(true);
      try {
        const data = await rpCall(`feedback`, rpCommon());
        const feedback = rpCleanFeedback(data.feedback);
        if (!feedback) throw new RpApiError(`other`, RP_MESSAGES.other);
        conv.feedback = feedback;
        conv.completedOn = rpTodayIso();
        rpSaveState();
        rpClearStatus();
      } catch (err) {
        rpHandleError(err);
      } finally {
        rpSetBusy(false);
        rpRenderFeedback();
        if (conv.feedback) {
          rpEl(`rp-feedback`).scrollIntoView({ block: `start` });
          rpEl(`rp-feedback-title`).focus(); // screen readers start reading at the report
        }
      }
    }

    // ---- The report --------------------------------------------------------------
    function rpTextEl(tag, text, className) {
      const el = document.createElement(tag);
      if (className) el.className = className;
      el.textContent = text;
      return el;
    }

    function rpRenderFeedback() {
      const conv = rpState.conversation;
      const section = rpEl(`rp-feedback`);
      const f = conv && conv.feedback;
      section.hidden = !f;
      if (!f) return;

      rpEl(`rp-f-summary`).textContent = f.summary;
      rpEl(`rp-f-strengths`).replaceChildren(...f.strengths.map(t => rpTextEl(`li`, t)));
      rpEl(`rp-f-strengths-block`).hidden = !f.strengths.length;

      rpEl(`rp-f-cando`).replaceChildren(...f.canDo.map(c => {
        const li = document.createElement(`li`);
        li.append(rpTextEl(`span`, c.statement), rpTextEl(`span`, c.scale, `tag tag-petrol rp-scale`));
        return li;
      }));
      rpEl(`rp-f-cando-block`).hidden = !f.canDo.length;

      rpEl(`rp-f-priorities`).replaceChildren(...f.priorities.map(p => {
        const tr = document.createElement(`tr`);
        const cells = [[p.learnerSaid, `You wrote`], [p.betterVersion, `A more natural way`], [p.why, `Why`]];
        tr.append(...cells.map(([text, label]) => {
          const td = rpTextEl(`td`, text);
          td.dataset.label = label; // shown above each line on small screens
          return td;
        }));
        return tr;
      }));
      rpEl(`rp-f-priorities-block`).hidden = !f.priorities.length;

      rpEl(`rp-f-next`).textContent = f.nextStep;
      rpEl(`rp-f-next-block`).hidden = !f.nextStep;

      // Q21: the trainer note is for the trainer only.
      rpEl(`rp-f-trainer`).textContent = f.trainerNote;
      rpEl(`rp-f-trainer-block`).hidden = !rpState.trainerMode || !rpState.trainerCode || !f.trainerNote; // Q28

      rpEl(`rp-f-transcript`).replaceChildren(...conv.messages.map(m => rpMessageItem(m)));
    }

    // ---- Download Results (W72) ------------------------------------------------------
    function rpSlug(text) {
      return String(text).toLowerCase().normalize(`NFD`).replace(/[̀-ͯ]/g, ``)
        .replace(/[^a-z0-9]+/g, `-`).replace(/^-+|-+$/g, ``).slice(0, 40) || `roleplay`;
    }

    function rpResultsFile() {
      const conv = rpState.conversation;
      return {
        format: RP_RESULTS_FORMAT,
        version: RP_RESULTS_VERSION,
        exportedOn: rpTodayIso(),
        data: {
          id: conv.id,
          completedOn: conv.completedOn || rpTodayIso(),
          level: rpState.level,
          scenario: rpState.scenario,
          messages: conv.messages,
          feedback: conv.feedback
        }
      };
    }

    function rpDownloadResults() {
      const conv = rpState.conversation;
      if (!conv || !conv.feedback) return;
      conv.downloaded = true; // Q25: no confirmation needed to start a new roleplay after this
      rpSaveState();
      const file = rpResultsFile();
      const name = `roleplay-results_${file.data.completedOn}_${rpSlug(rpState.scenario.title)}.json`;
      const blob = new Blob([JSON.stringify(file, null, 2)], { type: `application/json;charset=utf-8` });
      const url = URL.createObjectURL(blob);
      const link = document.createElement(`a`);
      link.href = url;
      link.download = name;
      link.style.display = `none`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }

    // ---- Print or Save as PDF (W72) --------------------------------------------------
    // While printing: the full scenario card and the full transcript are shown.
    let rpPrintState = null;

    function rpBeforePrint() {
      rpPrintState = { expanded: rpCardExpanded, open: rpEl(`rp-f-transcript-details`).open };
      rpCardExpanded = true;
      rpApplyCardView();
      rpEl(`rp-f-transcript-details`).open = true;
    }

    function rpAfterPrint() {
      if (!rpPrintState) return;
      rpCardExpanded = rpPrintState.expanded;
      rpApplyCardView();
      rpEl(`rp-f-transcript-details`).open = rpPrintState.open;
      rpPrintState = null;
    }

    function rpPrint() {
      window.print();
    }

    function rpInitFeedback() {
      rpEl(`rp-download`).addEventListener(`click`, rpDownloadResults);
      rpEl(`rp-print`).addEventListener(`click`, rpPrint);
      window.addEventListener(`beforeprint`, rpBeforePrint);
      window.addEventListener(`afterprint`, rpAfterPrint);
    }
