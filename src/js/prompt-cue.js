    // =========================================================================
    // STAGE 3 · PROMPT CUE AND AUTOMATIC STAGE RULES (A3, Trainer Cockpit only)
    // User Guide 3.2: the trainer taps Prompt Cue (subtle chime + highlight),
    // waits 3.0s for self-repair, then records the outcome. Wording W16–W23.
    // =========================================================================
    const DEFAULT_STAGE3_CHECK_TASK = `Delivery options brief (changed prompt, new listener)`;
    let promptCueHighlightTimer = null;

    // "7 Days (Nov 30)" / "14 Days (Dec 07)": the same labels as Stage 4.
    function delayWindowOptionsHtml() {
      return `
        <option value="7">7 Days (${formatMonthDay(addDays(getToday(), 7))})</option>
        <option value="14" selected>14 Days (${formatMonthDay(addDays(getToday(), 14))})</option>
      `;
    }

    function renderPromptCueBlock() {
      const chimeOn = appState.chimeOn !== false;
      return `
        <div class="aside-box" style="margin-top:var(--space-md);">
          <div class="btn-row">
            <button type="button" class="btn btn-primary" id="btn-prompt-cue" onclick="triggerPromptCue()">Prompt Cue</button>
            <button type="button" class="btn btn-secondary" id="btn-chime-toggle" aria-pressed="${chimeOn}" onclick="toggleChime()">Chime: ${chimeOn ? `On` : `Off`}</button>
          </div>
          <p style="font-size:0.8125rem; color:var(--on-surface-variant); margin:var(--space-xs) 0 var(--space-md) 0;">Signals the learner to self-correct, then starts the 3.0s silent pause.</p>
          <span class="field-label">Outcome after the pause</span>
          <div style="display:grid; grid-template-columns:minmax(0,2fr) minmax(0,1fr); gap:var(--space-sm); align-items:end; margin-top:var(--space-xs);">
            <div class="control-group">
              <label class="field-label" for="input-s3-task">Delayed Check Task</label>
              <input type="text" id="input-s3-task" class="field-input" value="${escapeHtml(DEFAULT_STAGE3_CHECK_TASK)}">
            </div>
            <div class="control-group">
              <label class="field-label" for="select-s3-days">Delay Window</label>
              <select id="select-s3-days" class="field-select">${delayWindowOptionsHtml()}</select>
            </div>
          </div>
          <div class="btn-row" style="margin-top:var(--space-sm);">
            <button type="button" class="btn btn-petrol" id="btn-self-repaired" onclick="recordStage3Outcome('self')">Self-repaired</button>
            <button type="button" class="btn btn-secondary" id="btn-needed-model" onclick="recordStage3Outcome('model')">Needed a model</button>
          </div>
          <div id="stage3-msg" role="status" style="margin-top:var(--space-xs); font-size:0.8125rem; color:var(--positive);"></div>
        </div>
      `;
    }

    function triggerPromptCue() {
      const panel = document.getElementById(`fading-stage-detail`);
      if (panel) {
        panel.classList.add(`is-cued`);
        clearTimeout(promptCueHighlightTimer);
        promptCueHighlightTimer = setTimeout(() => panel.classList.remove(`is-cued`), 1200);
      }
      if (appState.chimeOn !== false) playSoftChime();
      startWaitCue();
    }

    function toggleChime() {
      appState.chimeOn = appState.chimeOn === false;
      const btn = document.getElementById(`btn-chime-toggle`);
      if (btn) {
        btn.textContent = `Chime: ${appState.chimeOn ? `On` : `Off`}`;
        btn.setAttribute(`aria-pressed`, String(appState.chimeOn));
      }
      persistState();
    }

    function recordStage3Outcome(kind) {
      const today = todayIso();
      if (kind === `self`) {
        const taskEl = document.getElementById(`input-s3-task`);
        const daysEl = document.getElementById(`select-s3-days`);
        const title = (taskEl && taskEl.value.trim()) || DEFAULT_STAGE3_CHECK_TASK;
        const days = Number(daysEl && daysEl.value) || 14;
        const iso = isoDaysFromToday(days);
        appState.delayedQueue.unshift({
          id: `dq-${Date.now()}`,
          title: title,
          dueDate: iso,
          status: `Scheduled (${days}d)`,
          outcome: `Pending`
        });
        appState.notes.unshift({
          date: today,
          focus: `Stage 3 · Prompt-Before-Tell`,
          support: `3s Self-Repair`,
          text: `Self-repaired after the prompt cue. Delayed check scheduled for ${iso}: ${title}.`
        });
        resetWaitCue();
        appState.fadingStage = 4;
        renderKpis();
        renderFadingSection();
        renderDiagnosticNotes();
        const msg = document.getElementById(`dq-form-msg`);
        if (msg) {
          msg.style.color = `var(--positive)`;
          msg.textContent = `Self-repair logged. Delayed check scheduled for ${iso}. Moved to Stage 4.`;
        }
      } else {
        appState.notes.unshift({
          date: today,
          focus: `Stage 3 · Prompt-Before-Tell`,
          support: `Coached Model Needed`,
          text: `Needed a model after the prompt cue. Stayed in Stage 3.`
        });
        renderDiagnosticNotes();
        const msg = document.getElementById(`stage3-msg`);
        if (msg) msg.textContent = `Model logged. Staying in Stage 3: give a new changed sentence, then cue again.`;
      }
      persistState();
    }
