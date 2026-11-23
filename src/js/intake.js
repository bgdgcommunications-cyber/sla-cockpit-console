    // =========================================================================
    // 00 · 15-MINUTE DIAGNOSTIC INTAKE PROTOCOL (A1, Trainer Cockpit only)
    // Follows User Guide 2.1. Content approved by Sam on 2026-11-23:
    // scenario cards T1–T3, probe targets T4–T6, wording W1–W13.
    // =========================================================================
    const INTAKE_PHASE_SECONDS = { 1: 180, 2: 420, 3: 180, 4: 120 };

    const INTAKE_PHASE_TITLES = {
      1: `Phase 01 · Spontaneous Fluency Baseline (3 min)`,
      2: `Phase 02 · Workplace Scenario Card (7 min)`,
      3: `Phase 03 · Contrastive Hurdle Probe (3 min)`,
      4: `Phase 04 · Objective Triangulation, Tool T1 (2 min)`
    };

    // Phase 1 flags → the matching French-L1 error count on Save Intake
    const INTAKE_FLAGS = [
      { key: `syllableTiming`, label: `Syllable Timing`, detail: `syllable-timed flatness`, errorTag: `rhythm`, summary: `syllable timing` },
      { key: `glottalElision`, label: `Glottal Elision`, detail: `drops initial /h/ ('otel, 'ave)`, errorTag: `h_elision`, summary: `glottal elision` }
    ];

    // Phase 2 scoring sliders (User Guide 2.1 dimension names)
    const INTAKE_SCORES = [
      { key: `intelligibility`, label: `Acoustic Intelligibility & Word Stress`, summary: `intelligibility & word stress` },
      { key: `structure`, label: `Structural Stability & Adverb Placement`, summary: `structural stability & adverb placement` },
      { key: `pragmatics`, label: `Pragmatic Softening & Hedging`, summary: `pragmatic softening & hedging` }
    ];

    // Phase 2 scenario cards, one per CEFR level (T1–T3)
    const INTAKE_SCENARIOS = {
      B1: {
        title: `A Three-Week Delay on an Installation`,
        situation: `You manage the installation of new office equipment for a client in Manchester. Your supplier delivered the wrong model, so the go-live date moves from March 4 to March 25. The client calls to ask how the project is going.`,
        task: `Explain what happened and give the new date. Apologize, and offer one thing you can do to help the client in the meantime.`
      },
      B2: {
        title: `A Delayed Client Dashboard`,
        situation: `Your team is building a reporting dashboard for a client in Chicago. Their IT department took two weeks longer than planned to give you access to the data, and testing then revealed a data-quality problem. Delivery moves three weeks later than agreed. The client's project lead is frustrated and asks who is responsible.`,
        task: `Explain both causes without blaming the client directly, give the revised timeline, and propose one measure to protect the next milestone. Keep the tone cooperative.`
      },
      C1: {
        title: `Renegotiating a Delayed Go-Live`,
        situation: `You lead a system migration for a US client. A regulatory review in France has paused the data transfer, pushing the go-live back three weeks. The delay may trigger a late-delivery penalty in the contract, and the client's VP of Operations wants a firm date and an explanation of what went wrong.`,
        task: `Explain the delay and the uncertainty around the new date, defend how your team handled the issue, and negotiate a way forward (for example, a phased go-live) without committing to a date you cannot guarantee.`
      }
    };

    // Phase 3 contrastive probes: User Guide 2.1 wording, targets T4–T6
    const INTAKE_PROBES = [
      {
        key: `makeTake`,
        prompt: `How would you express 'J'ai pris une décision hier'?`,
        assesses: `Assessing make vs. take collocation.`,
        target: `"I made a decision yesterday."`,
        listenFor: `"I took a decision." Score this as Partly: it is accepted in British English.`,
        errorTag: `makedo`,
        addsTo: `Adds to: Make / Do & Faire Calques`,
        summary: `make vs. take`
      },
      {
        key: `adverb`,
        prompt: `How would you translate 'J'aime beaucoup cette stratégie'?`,
        assesses: `Assessing verb-adverb-object syntax.`,
        target: `"I really like this strategy." or "I like this strategy very much."`,
        listenFor: `"I like very much this strategy."`,
        errorTag: `adverb`,
        addsTo: `Adds to: Adverb Placement`,
        summary: `verb–adverb–object`
      },
      {
        key: `softening`,
        prompt: `Softening check: Rephrase 'Send me the audit report before noon' for a senior executive.`,
        assesses: ``,
        target: `Any of: "Could you send me the audit report before noon, please?" · "Would it be possible to have the audit report by noon?" · "I was wondering if you could send me the audit report before noon."`,
        listenFor: `a bare imperative, or "please" added to an otherwise unchanged command.`,
        errorTag: null,
        addsTo: `Recorded in the intake summary only.`,
        summary: `softening`
      }
    ];

    const INTAKE_RESULTS = [
      { key: `correct`, label: `Correct`, summary: `correct` },
      { key: `partly`, label: `Partly`, summary: `partly` },
      { key: `notyet`, label: `Not yet`, summary: `not yet` }
    ];

    function createEmptyIntakeDraft() {
      return {
        phase: 1,
        flags: { syllableTiming: false, glottalElision: false },
        scores: { intelligibility: 3, structure: 3, pragmatics: 3 },
        longestPauseSec: 0,
        pausesTimed: 0,
        probes: { makeTake: null, adverb: null, softening: null },
        savedOn: null
      };
    }

    // Accepts a saved draft from any version and returns a complete, valid one.
    function migrateIntakeDraft(saved) {
      const d = createEmptyIntakeDraft();
      if (!isPlainObject(saved)) return d;
      if ([1, 2, 3, 4].includes(saved.phase)) d.phase = saved.phase;
      if (isPlainObject(saved.flags)) Object.keys(d.flags).forEach(k => { d.flags[k] = !!saved.flags[k]; });
      if (isPlainObject(saved.scores)) {
        Object.keys(d.scores).forEach(k => {
          const n = Number(saved.scores[k]);
          if (Number.isInteger(n) && n >= 1 && n <= 5) d.scores[k] = n;
        });
      }
      const longest = Number(saved.longestPauseSec);
      if (Number.isFinite(longest) && longest >= 0) d.longestPauseSec = longest;
      const count = Number(saved.pausesTimed);
      if (Number.isInteger(count) && count >= 0) d.pausesTimed = count;
      if (isPlainObject(saved.probes)) {
        Object.keys(d.probes).forEach(k => {
          if (INTAKE_RESULTS.some(r => r.key === saved.probes[k])) d.probes[k] = saved.probes[k];
        });
      }
      if (typeof saved.savedOn === `string` && parseLocalIsoDate(saved.savedOn)) d.savedOn = saved.savedOn;
      return d;
    }

    // Ephemeral timers (never saved)
    const intakeSecondsLeft = Object.assign({}, INTAKE_PHASE_SECONDS);
    let intakeTimerId = null;
    let freezeStartedAt = null;
    let freezeTickId = null;
    let lastFreezeSec = 0;

    // -------------------------------------------------------------------------
    // Rendering
    // -------------------------------------------------------------------------
    function renderIntakeSection() {
      if (appState.perspective !== `trainer`) return;
      const d = appState.intakeDraft;
      for (let i = 1; i <= 4; i++) {
        const node = document.getElementById(`intake-phase-btn-${i}`);
        if (node) {
          node.classList.toggle(`is-current`, d.phase === i);
          node.setAttribute(`aria-pressed`, String(d.phase === i));
        }
      }

      const detail = document.getElementById(`intake-phase-detail`);
      if (detail) {
        const body = d.phase === 1 ? intakePhase1Html(d)
          : d.phase === 2 ? intakePhase2Html(d)
          : d.phase === 3 ? intakePhase3Html(d)
          : intakePhase4Html();
        detail.innerHTML = `
          <h3 style="margin:0;">${INTAKE_PHASE_TITLES[d.phase]}</h3>
          ${body}
        `;
      }

      const saveBtn = document.getElementById(`btn-save-intake`);
      const newBtn = document.getElementById(`btn-new-intake`);
      const msg = document.getElementById(`intake-save-msg`);
      if (saveBtn) saveBtn.disabled = !!d.savedOn;
      if (newBtn) newBtn.hidden = !d.savedOn;
      if (msg) {
        msg.textContent = d.savedOn
          ? `Intake saved on ${d.savedOn}: summary added to the Diagnostic Notes log and error counts updated.`
          : ``;
      }
    }

    function intakeTimerHtml() {
      const secs = intakeSecondsLeft[appState.intakeDraft.phase];
      return `
        <div class="timer-box" style="margin-top:var(--space-md);">
          <div>
            <span class="field-label">Phase Countdown</span>
            <div class="timer-digits ${secs <= 10 ? `is-urgent` : ``}" id="intake-timer-display">${formatSeconds(secs)}</div>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-primary" id="btn-intake-timer" onclick="toggleIntakeTimer()">${intakeTimerId ? `Pause` : `Start Timer`}</button>
            <button type="button" class="btn btn-secondary" onclick="resetIntakeTimer()">Reset</button>
          </div>
        </div>
      `;
    }

    function intakePhase1Html(d) {
      return `
        <p style="font-size:0.875rem; color:var(--on-surface-variant); margin:var(--space-xs) 0 0 0;">
          Ask the learner to introduce their current workplace responsibilities. Do not interrupt. Flag each pattern you hear.
        </p>
        ${intakeTimerHtml()}
        <div class="tagger-grid" style="margin-top:var(--space-md);">
          ${INTAKE_FLAGS.map(f => {
            const on = !!d.flags[f.key];
            return `
              <button type="button" class="tagger-btn ${on ? `is-selected` : ``}" id="intake-flag-${f.key}" aria-pressed="${on}" onclick="toggleIntakeFlag('${f.key}')">
                <div style="display:flex; justify-content:space-between; width:100%; align-items:center; gap:var(--space-sm);">
                  <strong style="font-size:0.875rem;">${f.label}</strong>
                  <span class="tag ${on ? `tag-error` : `tag-neutral`}">${on ? `Flagged` : `Not flagged`}</span>
                </div>
                <span class="figure-sub">${escapeHtml(f.detail)}</span>
              </button>
            `;
          }).join(``)}
        </div>
      `;
    }

    function intakePhase2Html(d) {
      const scen = INTAKE_SCENARIOS[appState.cefr] || INTAKE_SCENARIOS.B2;
      return `
        ${intakeTimerHtml()}
        <div class="aside-box" style="margin-top:var(--space-md);">
          <div class="field-label">Scenario Card (CEFR ${appState.cefr})</div>
          <strong style="display:block; margin:var(--space-xs) 0;" id="intake-scenario-title">${escapeHtml(scen.title)}</strong>
          <p style="margin:0 0 var(--space-xs) 0; font-size:0.9375rem;">${escapeHtml(scen.situation)}</p>
          <p style="margin:0; font-size:0.9375rem;"><strong>Your task:</strong> ${escapeHtml(scen.task)}</p>
          <p style="margin:var(--space-sm) 0 0 0; font-size:0.8125rem; color:var(--error);"><strong>Unassisted:</strong> no notes, no phrase frames, no visual aids.</p>
        </div>
        <div style="margin-top:var(--space-md); display:grid; gap:var(--space-sm);">
          ${INTAKE_SCORES.map(s => `
            <div class="control-group">
              <label class="field-label" for="intake-score-${s.key}">${s.label}</label>
              <div class="slider-row">
                <input type="range" id="intake-score-${s.key}" min="1" max="5" step="1" value="${d.scores[s.key]}" oninput="updateIntakeScore('${s.key}', this.value)">
                <span class="mono-readout" id="intake-score-val-${s.key}">${d.scores[s.key]} / 5</span>
              </div>
            </div>
          `).join(``)}
        </div>
        <div class="timer-box" style="margin-top:var(--space-md);">
          <div>
            <span class="field-label">Cognitive Freezing / Translation Latency</span>
            <div class="timer-digits" id="intake-freeze-display">${currentFreezeSeconds().toFixed(1)}s</div>
            <div class="figure-sub" id="intake-freeze-stats">${freezeStatsText(d)}</div>
          </div>
          <div class="btn-row">
            <button type="button" class="btn ${freezeStartedAt !== null ? `btn-gold` : `btn-primary`}" id="btn-intake-freeze" aria-pressed="${freezeStartedAt !== null}" onclick="toggleIntakeFreeze()">${freezeStartedAt !== null ? `Learner Resumes` : `Learner Freezes`}</button>
            <button type="button" class="btn btn-secondary" onclick="resetIntakeFreeze()">Reset</button>
          </div>
        </div>
      `;
    }

    function intakePhase3Html(d) {
      return `
        ${intakeTimerHtml()}
        <div style="display:flex; flex-direction:column; gap:var(--space-sm); margin-top:var(--space-md);">
          ${INTAKE_PROBES.map((p, i) => `
            <div class="aside-box">
              <div class="field-label">Probe ${i + 1}</div>
              <p style="font-weight:600; margin:var(--space-xs) 0;">“${escapeHtml(p.prompt)}”</p>
              ${p.assesses ? `<p class="figure-sub" style="margin:0;">(${escapeHtml(p.assesses)})</p>` : ``}
              <details style="margin-top:var(--space-xs);">
                <summary style="cursor:pointer; font-size:0.8125rem; font-weight:600; color:var(--secondary);">Reveal Target Answer</summary>
                <p style="margin:var(--space-xs) 0 0 0; font-weight:600; color:var(--positive);">${escapeHtml(p.target)}</p>
                <p style="margin:var(--space-xs) 0 0 0; font-size:0.8125rem;"><span class="hl-trap">Listen for:</span> ${escapeHtml(p.listenFor)}</p>
              </details>
              <div class="segmented" role="group" aria-label="Probe ${i + 1} result" style="margin-top:var(--space-sm); display:flex;">
                ${INTAKE_RESULTS.map(r => `
                  <button type="button" class="seg-btn ${d.probes[p.key] === r.key ? `is-active` : ``}" data-probe="${p.key}" data-result="${r.key}" aria-pressed="${d.probes[p.key] === r.key}" onclick="setIntakeProbe('${p.key}', '${r.key}')">${r.label}</button>
                `).join(``)}
              </div>
              <p class="figure-sub" style="margin:var(--space-xs) 0 0 0;">${escapeHtml(p.addsTo)}</p>
            </div>
          `).join(``)}
        </div>
      `;
    }

    function intakePhase4Html() {
      return `
        <p style="font-size:0.875rem; color:var(--on-surface-variant); margin:var(--space-xs) 0 0 0;">
          Complete the Tool T1 Needs Matrix with the learner. It becomes the Program Goal shown at the top of both views.
        </p>
        ${intakeTimerHtml()}
        <div style="margin-top:var(--space-md);">
          ${programGoalFieldsHtml(`intake-goal`)}
        </div>
      `;
    }

    // -------------------------------------------------------------------------
    // Phase countdown
    // -------------------------------------------------------------------------

    // Timers refresh the screen several times a second. Rewriting a button's text
    // while it is being pressed can make the browser drop the click, so button
    // text is only changed when it really changes.
    function setTextIfChanged(el, text) {
      if (el && el.textContent !== text) el.textContent = text;
    }

    function refreshIntakeTimerUi() {
      const secs = intakeSecondsLeft[appState.intakeDraft.phase];
      const disp = document.getElementById(`intake-timer-display`);
      if (disp) {
        disp.textContent = formatSeconds(secs);
        disp.classList.toggle(`is-urgent`, secs <= 10);
      }
      setTextIfChanged(document.getElementById(`btn-intake-timer`), intakeTimerId ? `Pause` : `Start Timer`);
    }

    function stopIntakeTimer() {
      if (intakeTimerId) {
        clearInterval(intakeTimerId);
        intakeTimerId = null;
      }
    }

    function toggleIntakeTimer() {
      if (intakeTimerId) {
        stopIntakeTimer();
        refreshIntakeTimerUi();
        return;
      }
      const phase = appState.intakeDraft.phase;
      if (intakeSecondsLeft[phase] <= 0) intakeSecondsLeft[phase] = INTAKE_PHASE_SECONDS[phase];
      intakeTimerId = setInterval(() => {
        const p = appState.intakeDraft.phase;
        if (intakeSecondsLeft[p] > 0) intakeSecondsLeft[p] -= 1;
        if (intakeSecondsLeft[p] <= 0) stopIntakeTimer();
        refreshIntakeTimerUi();
      }, 1000);
      refreshIntakeTimerUi();
    }

    function resetIntakeTimer() {
      stopIntakeTimer();
      const phase = appState.intakeDraft.phase;
      intakeSecondsLeft[phase] = INTAKE_PHASE_SECONDS[phase];
      refreshIntakeTimerUi();
    }

    // -------------------------------------------------------------------------
    // Freezing stopwatch (Phase 2): keeps the longest pause in seconds
    // -------------------------------------------------------------------------
    function currentFreezeSeconds() {
      if (freezeStartedAt === null) return lastFreezeSec;
      return Math.floor((performance.now() - freezeStartedAt) / 100) / 10;
    }

    function freezeStatsText(d) {
      return `Longest pause: ${d.longestPauseSec.toFixed(1)}s · Pauses timed: ${d.pausesTimed}`;
    }

    function refreshFreezeUi() {
      const d = appState.intakeDraft;
      const disp = document.getElementById(`intake-freeze-display`);
      if (disp) disp.textContent = `${currentFreezeSeconds().toFixed(1)}s`;
      const stats = document.getElementById(`intake-freeze-stats`);
      if (stats) stats.textContent = freezeStatsText(d);
      const btn = document.getElementById(`btn-intake-freeze`);
      if (btn) {
        const running = freezeStartedAt !== null;
        setTextIfChanged(btn, running ? `Learner Resumes` : `Learner Freezes`);
        if (btn.getAttribute(`aria-pressed`) !== String(running)) btn.setAttribute(`aria-pressed`, String(running));
        btn.classList.toggle(`btn-gold`, running);
        btn.classList.toggle(`btn-primary`, !running);
      }
    }

    function finishFreeze() {
      if (freezeStartedAt === null) return;
      const d = appState.intakeDraft;
      const secs = Math.round((performance.now() - freezeStartedAt) / 100) / 10;
      clearInterval(freezeTickId);
      freezeTickId = null;
      freezeStartedAt = null;
      lastFreezeSec = secs;
      d.pausesTimed += 1;
      d.longestPauseSec = Math.max(d.longestPauseSec, secs);
    }

    function toggleIntakeFreeze() {
      if (freezeStartedAt === null) {
        freezeStartedAt = performance.now();
        freezeTickId = setInterval(() => {
          setTextIfChanged(document.getElementById(`intake-freeze-display`), `${currentFreezeSeconds().toFixed(1)}s`);
        }, 100);
      } else {
        finishFreeze();
        persistState();
      }
      refreshFreezeUi();
    }

    function resetIntakeFreeze() {
      if (freezeTickId) clearInterval(freezeTickId);
      freezeTickId = null;
      freezeStartedAt = null;
      lastFreezeSec = 0;
      appState.intakeDraft.longestPauseSec = 0;
      appState.intakeDraft.pausesTimed = 0;
      refreshFreezeUi();
      persistState();
    }

    // -------------------------------------------------------------------------
    // Handlers
    // -------------------------------------------------------------------------
    function selectIntakePhase(n) {
      stopIntakeTimer();
      appState.intakeDraft.phase = n;
      renderIntakeSection();
      persistState();
    }

    function toggleIntakeFlag(key) {
      appState.intakeDraft.flags[key] = !appState.intakeDraft.flags[key];
      renderIntakeSection();
      const btn = document.getElementById(`intake-flag-${key}`);
      if (btn) btn.focus();
      persistState();
    }

    function updateIntakeScore(key, val) {
      appState.intakeDraft.scores[key] = Number(val);
      const out = document.getElementById(`intake-score-val-${key}`);
      if (out) out.textContent = `${val} / 5`;
      persistState();
    }

    // Updated in place so an open "Reveal Target Answer" stays open.
    function setIntakeProbe(key, result) {
      const probes = appState.intakeDraft.probes;
      probes[key] = probes[key] === result ? null : result;
      document.querySelectorAll(`[data-probe="${key}"]`).forEach(btn => {
        const active = btn.dataset.result === probes[key];
        btn.classList.toggle(`is-active`, active);
        btn.setAttribute(`aria-pressed`, String(active));
      });
      persistState();
    }

    function buildIntakeSummary(d, cefr) {
      const phase1 = INTAKE_FLAGS.map(f => `${f.summary} ${d.flags[f.key] ? `flagged` : `not flagged`}`).join(`; `);
      const scores = INTAKE_SCORES.map(s => `${s.summary} ${d.scores[s.key]}/5`).join(`; `);
      const pauses = d.pausesTimed > 0
        ? `longest pause ${d.longestPauseSec.toFixed(1)}s (${d.pausesTimed} pause${d.pausesTimed === 1 ? `` : `s`})`
        : `no pauses timed`;
      const phase3 = INTAKE_PROBES.map(p => {
        const r = INTAKE_RESULTS.find(x => x.key === d.probes[p.key]);
        return `${p.summary}, ${r ? r.summary : `not scored`}`;
      }).join(`; `);
      return `Phase 1: ${phase1}. Phase 2 (${cefr} card): ${scores}; ${pauses}. Phase 3: ${phase3}.`;
    }

    function saveIntake() {
      const d = appState.intakeDraft;
      if (d.savedOn) return; // already saved: never count the same intake twice
      finishFreeze();
      const date = todayIso();
      const summary = buildIntakeSummary(d, appState.cefr);

      const bump = tag => { appState.errorCounts[tag] = (appState.errorCounts[tag] || 0) + 1; };
      INTAKE_FLAGS.forEach(f => { if (d.flags[f.key]) bump(f.errorTag); });
      INTAKE_PROBES.forEach(p => {
        if (p.errorTag && (d.probes[p.key] === `partly` || d.probes[p.key] === `notyet`)) bump(p.errorTag);
      });

      appState.notes.unshift({ date: date, focus: `Diagnostic Intake (15 min)`, support: `Baseline Intake`, text: summary });
      appState.intakes.unshift({ date: date, cefr: appState.cefr, summary: summary });
      d.savedOn = date;

      renderIntakeSection();
      renderCafSection();
      renderDiagnosticNotes();
      renderCharts();
      persistState();
    }

    // Stops and clears the intake's running timers (they are never saved).
    function resetIntakeRuntime() {
      stopIntakeTimer();
      Object.assign(intakeSecondsLeft, INTAKE_PHASE_SECONDS);
      if (freezeTickId) clearInterval(freezeTickId);
      freezeTickId = null;
      freezeStartedAt = null;
      lastFreezeSec = 0;
    }

    function startNewIntake() {
      resetIntakeRuntime();
      appState.intakeDraft = createEmptyIntakeDraft();
      renderIntakeSection();
      persistState();
    }

    // Export Dossier section: "--- DIAGNOSTIC INTAKE SUMMARY ---"
    function intakeSummaryExportLines() {
      if (!appState.intakes.length) return [`Not recorded yet.`];
      return appState.intakes.map(i => `* ${i.date}: ${i.summary}`);
    }
