    // =========================================================================
    // FEEDBACK FILE EXCHANGE (A8)
    // Trainer → learner: a "feedback" file. Learner → trainer: a "practice" file.
    // Plain JSON that the user saves and emails; nothing is sent anywhere.
    // Importing shows a review first and never deletes the other side's work.
    // Wording approved by Sam on 2026-11-23 (W38–W43, W45).
    // =========================================================================
    const EXCHANGE_FORMATS = { feedback: `sla-cockpit-feedback`, practice: `sla-cockpit-practice` };
    const EXCHANGE_VERSION = 1;
    let pendingImport = null; // { kind, clean, plan, lines }

    function trackTitle(track) {
      return track === `35h` ? `35h Intensive` : `20h Standard`;
    }

    // Newest first; items with the same date keep their order.
    function sortByDateDesc(items) {
      return items
        .map((item, i) => [item, i])
        .sort((a, b) => String(b[0].date || ``).localeCompare(String(a[0].date || ``)) || a[1] - b[1])
        .map(pair => pair[0]);
    }

    const noteKey = n => `${n.date}|${n.focus}|${n.text}`;
    const intakeKey = i => `${i.date}|${i.summary}`;
    const isSelfEvaluation = n => n.support === `Self-Evaluation`;

    function countPhrase(newCount, updatedCount) {
      const parts = [];
      if (newCount) parts.push(`${newCount} new`);
      if (updatedCount) parts.push(`${updatedCount} updated`);
      return parts.join(`, `);
    }

    function toolNames(flags) {
      return COMMUNICATION_TOOLS.filter(t => flags[t.key]).map(t => t.name).join(`, `) || `none`;
    }

    // -------------------------------------------------------------------------
    // Buttons and status line (control bar, "Dossier Actions")
    // -------------------------------------------------------------------------
    function renderExchangeActions() {
      const actions = document.getElementById(`exchange-actions`);
      const status = document.getElementById(`exchange-status`);
      if (!actions || !status) return;
      const isTrainer = appState.perspective === `trainer`;
      if (pendingImport && pendingImport.kind !== (isTrainer ? `practice` : `feedback`)) cancelPendingImport();
      if (isTrainer) {
        actions.innerHTML = `
          <button type="button" class="btn btn-secondary" id="btn-export-feedback" onclick="exportFeedbackFile()">Export Feedback for Learner</button>
          <button type="button" class="btn btn-secondary" id="btn-import-practice" onclick="startImport('practice')">Import Practice File</button>
          <button type="button" class="btn btn-secondary" id="btn-import-roleplay" onclick="startRoleplayImport()">Import Roleplay Results</button>
        `;
        status.textContent = appState.lastPracticeImportedOn
          ? `Last practice file imported: ${formatLongDate(appState.lastPracticeImportedOn)}`
          : `Not imported yet`;
      } else {
        actions.innerHTML = `
          <button type="button" class="btn btn-secondary" id="btn-import-feedback" onclick="startImport('feedback')">Import Feedback</button>
          <button type="button" class="btn btn-secondary" id="btn-export-practice" onclick="exportPracticeFile()">Export Practice File</button>
          ${roleplayAppLink() ? `<button type="button" class="btn btn-petrol" id="btn-practice-roleplay" onclick="openRoleplayPractice()">Practice a Roleplay</button>` : ``}
        `;
        status.textContent = appState.lastFeedbackImportedOn
          ? `Last feedback imported: ${formatLongDate(appState.lastFeedbackImportedOn)}`
          : `Not imported yet`;
      }
    }

    function showExchangeNotice(text, tone) {
      const el = document.getElementById(`exchange-notice`);
      if (!el) return;
      el.textContent = text;
      el.classList.toggle(`is-warning`, tone === `warning`);
      el.classList.toggle(`is-positive`, tone === `positive`);
      el.hidden = !text;
    }

    // -------------------------------------------------------------------------
    // Export
    // -------------------------------------------------------------------------
    function downloadExchangeFile(filename, kind, data) {
      const payload = JSON.stringify({
        format: EXCHANGE_FORMATS[kind],
        version: EXCHANGE_VERSION,
        exportedOn: todayIso(),
        data: data
      }, null, 2);
      if (hasNotebookApi(`triggerFileDownload`)) {
        window.notebookAppApi.triggerFileDownload({ content: payload, contentType: `application/json`, encoding: `UTF-8`, filename: filename });
        return;
      }
      downloadTextFile(filename, payload, `application/json`, { bom: false });
    }

    // Trainer → learner: program goal, intake summaries, trainer notes, error counts,
    // islands, delayed checks, session-focus tools, plus level/track/hours (Q8).
    function exportFeedbackFile() {
      downloadExchangeFile(`feedback-for-learner_${todayIso()}.json`, `feedback`, {
        programGoal: appState.programGoal,
        intakes: appState.intakes,
        notes: appState.notes.filter(n => !isSelfEvaluation(n)),
        errorCounts: appState.errorCounts,
        islands: appState.islands,
        delayedQueue: appState.delayedQueue,
        toolFocus: appState.toolFocus,
        cefr: appState.cefr,
        track: appState.track,
        hoursDone: appState.hoursDone,
        sessionMinutes: appState.sessionMinutes
      });
    }

    // Learner → trainer: the learner's own island drafts, Life Audit, routine progress,
    // "Practiced this week" ticks and self-evaluation notes.
    function exportPracticeFile() {
      downloadExchangeFile(`practice-file_${todayIso()}.json`, `practice`, {
        islands: appState.islands.filter(i => i.author === `learner`),
        lifeAudit: appState.lifeAudit,
        routine: appState.routine,
        toolPracticed: appState.toolPracticed,
        notes: appState.notes.filter(isSelfEvaluation)
      });
    }

    // -------------------------------------------------------------------------
    // Import: choose file → check it → review what will change → apply
    // -------------------------------------------------------------------------
    function startImport(kind) {
      const input = document.getElementById(`import-file-input`);
      if (!input) return;
      input.value = ``;
      input.dataset.kind = kind;
      input.click();
    }

    function wrongFileMessage(kind) {
      return kind === `feedback`
        ? `This file can't be imported here. Please choose a feedback file exported from the Trainer Cockpit.`
        : `This file can't be imported here. Please choose a practice file exported from the Student Portal.`;
    }

    function readFileText(file) {
      if (typeof file.text === `function`) return file.text();
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsText(file);
      });
    }

    // A complete, empty state used to check and clean incoming data.
    function createEmptyExchangeBase() {
      return Object.assign({}, appState, {
        islands: [], notes: [], delayedQueue: [], intakes: [], lifeAudit: [],
        errorCounts: { h_elision: 0, rhythm: 0, adverb: 0, makedo: 0 },
        programGoal: createEmptyProgramGoal(), toolFocus: {}, toolPracticed: {}
      });
    }

    async function handleImportFile(input) {
      const file = input.files && input.files[0];
      const kind = input.dataset.kind === `practice` ? `practice` : `feedback`;
      if (!file) return;
      showExchangeNotice(``);
      let raw = null;
      try {
        raw = JSON.parse(String(await readFileText(file)).replace(/^﻿/, ``));
      } catch (e) {
        raw = null;
      }
      input.value = ``;
      if (!isPlainObject(raw) || raw.format !== EXCHANGE_FORMATS[kind] || !isPlainObject(raw.data)) {
        cancelPendingImport();
        showExchangeNotice(wrongFileMessage(kind), `warning`);
        return;
      }
      const has = key => Object.prototype.hasOwnProperty.call(raw.data, key);
      const clean = migrateSavedState(raw.data, createEmptyExchangeBase());
      const planned = kind === `feedback` ? planFeedbackImport(clean, has) : planPracticeImport(clean, has);
      pendingImport = { kind: kind, clean: clean, plan: planned.plan, lines: planned.lines };
      renderImportReview();
    }

    function planFeedbackImport(c, has) {
      const lines = [];
      const plan = {};
      if (has(`programGoal`) && !programGoalIsEmpty(c.programGoal) && JSON.stringify(c.programGoal) !== JSON.stringify(appState.programGoal)) {
        plan.goal = true;
        lines.push(`Program goal: will be replaced`);
      }
      if (has(`intakes`)) {
        const known = new Set(appState.intakes.map(intakeKey));
        plan.intakes = c.intakes.filter(i => !known.has(intakeKey(i)));
        if (plan.intakes.length) lines.push(`Intake summaries: ${plan.intakes.length} new`);
      }
      if (has(`notes`)) {
        const known = new Set(appState.notes.map(noteKey));
        plan.notes = c.notes.filter(n => !isSelfEvaluation(n) && !known.has(noteKey(n)));
        if (plan.notes.length) lines.push(`Notes: ${plan.notes.length} new`);
      }
      if (has(`islands`)) {
        const byId = new Map(appState.islands.map(i => [i.id, i]));
        plan.newIslands = c.islands.filter(i => !byId.has(i.id));
        plan.updatedIslands = c.islands.filter(i => {
          const mine = byId.get(i.id);
          return mine && (mine.title !== i.title || mine.body !== i.body || mine.bridge !== i.bridge || !!mine.verified !== !!i.verified);
        });
        const phrase = countPhrase(plan.newIslands.length, plan.updatedIslands.length);
        if (phrase) lines.push(`Islands: ${phrase}`);
      }
      if (has(`delayedQueue`)) {
        const byId = new Map(appState.delayedQueue.map(q => [q.id, q]));
        plan.newChecks = c.delayedQueue.filter(q => !byId.has(q.id));
        plan.updatedChecks = c.delayedQueue.filter(q => {
          const mine = byId.get(q.id);
          return mine && (mine.title !== q.title || mine.dueDate !== q.dueDate || mine.outcome !== q.outcome);
        });
        const phrase = countPhrase(plan.newChecks.length, plan.updatedChecks.length);
        if (phrase) lines.push(`Delayed checks: ${phrase}`);
      }
      if (has(`errorCounts`)) {
        const keys = ERROR_TAGS.map(e => e.id);
        if (keys.some(k => (c.errorCounts[k] || 0) !== (appState.errorCounts[k] || 0))) {
          plan.errorCounts = true;
          lines.push(`Error counts: will be updated`);
        }
      }
      if (has(`toolFocus`) && JSON.stringify(pickToolFlags(c.toolFocus)) !== JSON.stringify(pickToolFlags(appState.toolFocus))) {
        plan.toolFocus = true;
        lines.push(`Session focus tools: ${toolNames(c.toolFocus)}`);
      }
      if ((has(`cefr`) && c.cefr !== appState.cefr) || (has(`track`) && c.track !== appState.track) || (has(`hoursDone`) && c.hoursDone !== appState.hoursDone) || (has(`sessionMinutes`) && c.sessionMinutes !== appState.sessionMinutes)) {
        plan.level = { cefr: has(`cefr`), track: has(`track`), hoursDone: has(`hoursDone`), sessionMinutes: has(`sessionMinutes`) };
        lines.push(`Level and track: ${c.cefr} · ${trackTitle(c.track)} · ${c.hoursDone.toFixed(1)}h completed`);
      }
      return { plan: plan, lines: lines };
    }

    function planPracticeImport(c, has) {
      const lines = [];
      const plan = {};
      if (has(`islands`)) {
        const known = new Set(appState.islands.map(i => i.id));
        plan.newIslands = c.islands.filter(i => !known.has(i.id));
        if (plan.newIslands.length) lines.push(`Island drafts: ${plan.newIslands.length} new`);
      }
      if (has(`lifeAudit`)) {
        const known = new Set(appState.lifeAudit.map(e => e.id));
        plan.audit = c.lifeAudit.filter(e => !known.has(e.id));
        const n = plan.audit.length;
        if (n) lines.push(`Life Audit: ${n} new entr${n === 1 ? `y` : `ies`}`);
      }
      if (has(`notes`)) {
        const known = new Set(appState.notes.map(noteKey));
        plan.notes = c.notes.filter(n => isSelfEvaluation(n) && !known.has(noteKey(n)));
        if (plan.notes.length) lines.push(`Self-evaluation notes: ${plan.notes.length} new`);
      }
      if (has(`routine`) && JSON.stringify(c.routine) !== JSON.stringify(appState.routine)) {
        plan.routine = true;
        const done = WEEKLY_ROUTINE.filter(d => c.routine.done[d.day]).length;
        const started = parseLocalIsoDate(c.routine.weekStartedOn);
        lines.push(`Weekly routine: ${done} / 5 days done (week started ${started ? formatMonthDay(started) : c.routine.weekStartedOn})`);
      }
      if (has(`toolPracticed`) && JSON.stringify(pickToolFlags(c.toolPracticed)) !== JSON.stringify(pickToolFlags(appState.toolPracticed))) {
        plan.practiced = true;
        lines.push(`Practiced this week: ${toolNames(c.toolPracticed)}`);
      }
      return { plan: plan, lines: lines };
    }

    function renderImportReview() {
      const panel = document.getElementById(`import-review`);
      const list = document.getElementById(`import-review-lines`);
      const apply = document.getElementById(`btn-apply-import`);
      if (!panel || !list || !apply || !pendingImport) return;
      const lines = pendingImport.lines.length ? pendingImport.lines : [`Nothing new in this file.`];
      list.innerHTML = lines.map(l => `<li>${escapeHtml(l)}</li>`).join(``);
      apply.textContent = pendingImport.kind === `feedback` ? `Apply Feedback` : `Apply Practice File`;
      panel.hidden = false;
      panel.scrollIntoView({ block: `center` });
      apply.focus();
    }

    function cancelPendingImport() {
      pendingImport = null;
      const panel = document.getElementById(`import-review`);
      if (panel) panel.hidden = true;
    }

    function applyPendingImport() {
      if (!pendingImport) return;
      const { kind, clean, plan } = pendingImport;
      let done;
      if (kind === `feedback`) {
        if (plan.goal) appState.programGoal = Object.assign(createEmptyProgramGoal(), clean.programGoal);
        if (plan.intakes && plan.intakes.length) appState.intakes = sortByDateDesc([...plan.intakes, ...appState.intakes]);
        if (plan.notes && plan.notes.length) appState.notes = sortByDateDesc([...plan.notes, ...appState.notes]);
        (plan.updatedIslands || []).forEach(i => {
          const mine = appState.islands.find(x => x.id === i.id);
          if (mine) Object.assign(mine, { title: i.title, body: i.body, bridge: i.bridge, verified: !!i.verified, tiers: i.tiers });
        });
        if (plan.newIslands && plan.newIslands.length) appState.islands = [...plan.newIslands, ...appState.islands];
        (plan.updatedChecks || []).forEach(q => {
          const mine = appState.delayedQueue.find(x => x.id === q.id);
          if (mine) Object.assign(mine, { title: q.title, dueDate: q.dueDate, status: q.status, outcome: q.outcome });
        });
        if (plan.newChecks && plan.newChecks.length) appState.delayedQueue = [...plan.newChecks, ...appState.delayedQueue];
        if (plan.errorCounts) appState.errorCounts = Object.assign({}, clean.errorCounts);
        if (plan.toolFocus) appState.toolFocus = pickToolFlags(clean.toolFocus);
        if (plan.level) {
          if (plan.level.cefr) appState.cefr = clean.cefr;
          if (plan.level.track) appState.track = clean.track;
          if (plan.level.hoursDone) appState.hoursDone = clean.hoursDone;
          if (plan.level.sessionMinutes) appState.sessionMinutes = clean.sessionMinutes;
        }
        appState.lastFeedbackImportedOn = todayIso();
        done = `Feedback imported. Your own work was kept.`;
      } else {
        if (plan.newIslands && plan.newIslands.length) {
          const drafts = plan.newIslands.map(i => Object.assign({}, i, { verified: false, author: `learner` }));
          appState.islands = [...drafts, ...appState.islands];
        }
        if (plan.audit && plan.audit.length) appState.lifeAudit = sortByDateDesc([...plan.audit, ...appState.lifeAudit]);
        if (plan.notes && plan.notes.length) appState.notes = sortByDateDesc([...plan.notes, ...appState.notes]);
        if (plan.routine) appState.routine = clean.routine;
        if (plan.practiced) appState.toolPracticed = pickToolFlags(clean.toolPracticed);
        appState.lastPracticeImportedOn = todayIso();
        done = `Practice file imported. The learner's islands are marked Draft for you to verify.`;
      }
      cancelPendingImport();
      renderAll();
      persistState();
      showExchangeNotice(done, `positive`);
    }
