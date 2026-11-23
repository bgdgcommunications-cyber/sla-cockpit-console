    // =========================================================================
    // PROGRAM GOAL · TOOL T1 NEEDS MATRIX (A2)
    // Editable in the Trainer Cockpit (card + Intake Phase 4), read-only in
    // the Student Portal. Hints are the User Guide 2.1 examples.
    // =========================================================================
    const PROGRAM_GOAL_FIELDS = [
      { key: `audience`, label: `Target Audience`, hint: `e.g., Anglo-American C-suite executives, non-native European supplier teams` },
      { key: `action`, label: `Observable Action`, hint: `e.g., Defend budget discrepancies during quarterly audit calls` },
      { key: `conditions`, label: `Execution Conditions`, hint: `e.g., Unassisted oral delivery under real-time questioning without notes` },
      { key: `criteria`, label: `Mastery Criteria`, hint: `e.g., Zero critical adverb placement errors, successful deployment of three pragmatic hedges, and unassisted recovery from listener interruptions` }
    ];

    function createEmptyProgramGoal() {
      return { audience: ``, action: ``, conditions: ``, criteria: `` };
    }

    function programGoalIsEmpty(goal) {
      return PROGRAM_GOAL_FIELDS.every(f => !String((goal && goal[f.key]) || ``).trim());
    }

    // The four editable boxes. Used on the Program Goal card and in Intake Phase 4;
    // both stay in step because each box is tagged with data-goal-field.
    function programGoalFieldsHtml(idPrefix) {
      return `
        <div class="goal-grid">
          ${PROGRAM_GOAL_FIELDS.map(f => `
            <div class="control-group">
              <label class="field-label" for="${idPrefix}-${f.key}">${f.label}</label>
              <textarea id="${idPrefix}-${f.key}" class="field-textarea goal-textarea" data-goal-field="${f.key}" placeholder="${escapeHtml(f.hint)}" oninput="updateProgramGoalField('${f.key}', this)">${escapeHtml(appState.programGoal[f.key] || ``)}</textarea>
            </div>
          `).join(``)}
        </div>
      `;
    }

    function renderProgramGoal() {
      const note = document.getElementById(`program-goal-note`);
      const body = document.getElementById(`program-goal-body`);
      if (!note || !body) return;
      const goal = appState.programGoal;
      let noteText = ``;

      if (appState.perspective === `trainer`) {
        noteText = `Agreed with the learner in Phase 4 of the Diagnostic Intake. Edit any time; the learner sees it read-only.`;
        body.innerHTML = programGoalFieldsHtml(`goal`);
      } else if (programGoalIsEmpty(goal)) {
        noteText = `Your trainer will set your program goal with you in your first session.`;
        body.innerHTML = ``;
      } else {
        body.innerHTML = `
          <dl class="goal-grid goal-readonly">
            ${PROGRAM_GOAL_FIELDS.map(f => `
              <div>
                <dt class="field-label">${f.label}</dt>
                <dd class="goal-value">${escapeHtml(String(goal[f.key] || ``).trim() || `—`)}</dd>
              </div>
            `).join(``)}
          </dl>
        `;
      }
      note.textContent = noteText;
      note.hidden = !noteText;
    }

    function updateProgramGoalField(key, sourceEl) {
      appState.programGoal[key] = sourceEl.value;
      document.querySelectorAll(`[data-goal-field="${key}"]`).forEach(el => {
        if (el !== sourceEl && el.value !== sourceEl.value) el.value = sourceEl.value;
      });
      persistState();
    }

    // Export Dossier section: "--- PROGRAM GOAL (TOOL T1 NEEDS MATRIX) ---"
    function programGoalExportLines() {
      if (programGoalIsEmpty(appState.programGoal)) return [`Not recorded yet.`];
      return PROGRAM_GOAL_FIELDS.map(f => {
        const value = String(appState.programGoal[f.key] || ``).replace(/\s*\n\s*/g, ` `).trim();
        return `${f.label}: ${value || `—`}`;
      });
    }
