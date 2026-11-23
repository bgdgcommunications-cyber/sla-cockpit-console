    // =========================================================================
    // EDITIONS (A10)
    // The build writes APP_EDITION into each file: `trainer` (dist/index.html)
    // or `learner` (dist/learner.html). The learner file has no Trainer Cockpit,
    // no module 00 and no trainer notes form (removed at build time), starts
    // empty (Q6), and has a self-evaluation form instead (Q7, wording W36, W44).
    // =========================================================================
    const IS_LEARNER_EDITION = APP_EDITION === `learner`;

    // Q6: the learner file starts with no sample-profile data.
    function applyEmptyLearnerData() {
      appState.perspective = `student`;
      appState.cefr = `B2`;
      appState.track = `20h`;
      appState.industry = `Finance`;
      appState.hoursDone = 0;
      appState.errorCounts = { h_elision: 0, rhythm: 0, adverb: 0, makedo: 0 };
      appState.islands = [];
      appState.hiddenIslands = {};
      appState.delayedQueue = [];
      appState.notes = [];
      appState.workplaceDraft = ``;
      appState.programGoal = createEmptyProgramGoal();
      appState.intakeDraft = createEmptyIntakeDraft();
      appState.intakes = [];
    }

    // W36: shown in the learner file until the first feedback file is imported.
    function renderLearnerWelcome() {
      const el = document.getElementById(`learner-welcome`);
      if (el) el.hidden = !!appState.lastFeedbackImportedOn;
    }

    // Q7, W44: learner self-evaluation notes, tagged "Self-Evaluation".
    // They appear in the learner's log and travel to the trainer in the practice file.
    function addSelfEvaluationNote() {
      const el = document.getElementById(`input-selfeval-text`);
      if (!el) return;
      const text = el.value.trim();
      if (!text) return;
      appState.notes.unshift({ date: todayIso(), focus: `Self-Evaluation`, support: `Self-Evaluation`, text: text });
      el.value = ``;
      renderDiagnosticNotes();
      persistState();
    }
