    // =========================================================================
    // PERSISTENCE
    // Inside Gemini Notebook: window.notebookAppApi (unchanged behavior).
    // Everywhere else: this browser's localStorage, saved on every change.
    // =========================================================================
    // The trainer file and the learner file keep separate saved data (A10), so both
    // can be opened on the same computer without mixing.
    const STORAGE_KEY = APP_EDITION === `learner` ? `sla-cockpit-console:learner:state` : `sla-cockpit-console:state`;
    const STATE_SCHEMA_VERSION = 7; // 1: Phase 1 · 2: + goal, intake, chime · 3: + Life Audit, tools, routine, metronome · 4: + feedback-file dates, island author · 5: + recording and speech-check settings · 6: + session length · 7: + completed roleplays
    let browserStorageStatus = `unknown`; // `notebook` | `ok` | `unavailable`

    function hasNotebookApi(method) {
      return !!(window.notebookAppApi && typeof window.notebookAppApi[method] === `function`);
    }

    function isPlainObject(value) {
      return !!value && typeof value === `object` && !Array.isArray(value);
    }

    function probeBrowserStorage() {
      try {
        const probeKey = `${STORAGE_KEY}:probe`;
        window.localStorage.setItem(probeKey, `1`);
        const ok = window.localStorage.getItem(probeKey) === `1`;
        window.localStorage.removeItem(probeKey);
        return ok;
      } catch (e) {
        return false;
      }
    }

    function readStateFromBrowser() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    }

    function saveStateToBrowser() {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
        if (browserStorageStatus !== `ok`) {
          browserStorageStatus = `ok`;
          renderStorageNotice();
        }
        return true;
      } catch (e) {
        browserStorageStatus = `unavailable`;
        renderStorageNotice();
        return false;
      }
    }

    function renderStorageNotice() {
      const el = document.getElementById(`storage-notice`);
      if (el) el.hidden = browserStorageStatus !== `unavailable`;
    }

    // Accepts state saved by any earlier version (including the original Gemini
    // Notebook file) and returns a complete, valid state. Missing or damaged
    // values fall back to `base` (the default sample profile).
    function migrateSavedState(saved, base) {
      if (!isPlainObject(saved)) return null;
      const s = Object.assign({}, base, saved);

      const pick = (key, allowed) => {
        if (!allowed.includes(s[key])) s[key] = base[key];
      };
      pick(`perspective`, [`trainer`, `student`]);
      pick(`cefr`, [`B1`, `B2`, `C1`]);
      pick(`track`, [`20h`, `35h`]);
      pick(`presetKey`, [...Object.keys(PRESETS), `blank`]);
      pick(`cafMode`, [`fluency`, `accuracy`, `complexity`]);
      pick(`selectedErrorTag`, ERROR_TAGS.map(e => e.id));
      pick(`fadingStage`, [1, 2, 3, 4]);
      pick(`fsiDrill`, Object.keys(FSI_DRILLS));
      pick(`industry`, Object.keys(INDUSTRY_WORKBENCH));
      pick(`pragmaticTone`, [`direct`, `neutral`, `hedged`]);

      [`prepSec`, `novelty`, `pressure`, `hoursDone`, `fsiSubIndex`, `fsiTransIndex`, `fsiRespIndex`, `fsiBufferHits`, `fsiBufferTotal`].forEach(key => {
        if (!Number.isFinite(s[key])) s[key] = base[key];
      });
      if (typeof s.workplaceDraft !== `string`) s.workplaceDraft = base.workplaceDraft;

      const counts = Object.assign({}, base.errorCounts);
      if (isPlainObject(saved.errorCounts)) {
        Object.keys(saved.errorCounts).forEach(k => {
          const n = Number(saved.errorCounts[k]);
          if (Number.isFinite(n)) counts[k] = n;
        });
      }
      s.errorCounts = counts;
      if (!isPlainObject(s.hiddenIslands)) s.hiddenIslands = {};

      const text = v => (v === undefined || v === null ? `` : String(v));
      s.islands = (Array.isArray(s.islands) ? s.islands : base.islands)
        .filter(isPlainObject)
        .map(i => Object.assign({}, i, { id: text(i.id) || `isl-${Math.random().toString(36).slice(2)}`, title: text(i.title), body: text(i.body), bridge: text(i.bridge), verified: !!i.verified, author: i.author === `learner` ? `learner` : `trainer` }));
      s.delayedQueue = (Array.isArray(s.delayedQueue) ? s.delayedQueue : base.delayedQueue)
        .filter(isPlainObject)
        .map(q => Object.assign({}, q, { id: text(q.id) || `dq-${Math.random().toString(36).slice(2)}`, title: text(q.title), dueDate: text(q.dueDate), status: text(q.status), outcome: text(q.outcome) || `Pending` }));
      s.notes = (Array.isArray(s.notes) ? s.notes : base.notes)
        .filter(isPlainObject)
        .map(n => Object.assign({}, n, { date: text(n.date), focus: text(n.focus), support: text(n.support), text: text(n.text) }));

      // Added in Phase 2: program goal, diagnostic intake, prompt-cue chime
      const goal = createEmptyProgramGoal();
      if (isPlainObject(saved.programGoal)) Object.keys(goal).forEach(k => { goal[k] = text(saved.programGoal[k]); });
      s.programGoal = goal;
      s.intakeDraft = migrateIntakeDraft(saved.intakeDraft);
      s.intakes = (Array.isArray(saved.intakes) ? saved.intakes : [])
        .filter(isPlainObject)
        .map(i => ({ date: text(i.date), cefr: text(i.cefr), summary: text(i.summary) }));
      s.chimeOn = saved.chimeOn !== false;

      // Added in Phase 3: Life Audit, 7 Tools marks, weekly routine, metronome
      s.lifeAudit = (Array.isArray(saved.lifeAudit) ? saved.lifeAudit : [])
        .filter(isPlainObject)
        .map(e => ({ id: text(e.id) || `audit-${Math.random().toString(36).slice(2)}`, date: text(e.date), situation: text(e.situation), who: text(e.who), said: text(e.said) }));
      s.toolFocus = pickToolFlags(saved.toolFocus);
      s.toolPracticed = pickToolFlags(saved.toolPracticed);
      s.routine = migrateRoutine(saved.routine);
      const m = isPlainObject(saved.metronome) ? saved.metronome : {};
      const bpm = Number(m.bpm);
      s.metronome = {
        bpm: Number.isInteger(bpm) && bpm >= 40 && bpm <= 160 ? bpm : 60,
        sound: m.sound !== false
      };

      // Added in Phase 4: when feedback / practice files were last imported
      const validDate = v => (typeof v === `string` && parseLocalIsoDate(v) ? v : null);
      s.lastFeedbackImportedOn = validDate(saved.lastFeedbackImportedOn);
      s.lastPracticeImportedOn = validDate(saved.lastPracticeImportedOn);

      // Added after the build: session length on the 20h track (60 or 75 minutes)
      s.sessionMinutes = Number(saved.sessionMinutes) === 60 ? 60 : 75;

      // Added in Phase 5: record with the countdown; speech-to-text switch (off by default)
      s.recordWithCountdown = saved.recordWithCountdown === true;
      const sc = isPlainObject(saved.speechCheck) ? saved.speechCheck : {};
      s.speechCheck = { enabled: sc.enabled === true && sc.noticeAccepted === true, noticeAccepted: sc.noticeAccepted === true };

      // Added with Roleplay Practice: results imported from the app (Trainer Cockpit)
      s.roleplays = cleanRoleplayList(saved.roleplays);

      s.schemaVersion = STATE_SCHEMA_VERSION;
      return s;
    }

    // Loads saved state into appState (call after the default preset is applied).
    async function loadSavedState() {
      const base = appState;
      if (hasNotebookApi(`getAppState`)) {
        browserStorageStatus = `notebook`;
        try {
          const saved = await window.notebookAppApi.getAppState();
          const migrated = migrateSavedState(saved, base);
          if (migrated) appState = migrated;
        } catch (e) {
          // Proceed with default preset state
        }
        return;
      }
      browserStorageStatus = probeBrowserStorage() ? `ok` : `unavailable`;
      const migrated = migrateSavedState(readStateFromBrowser(), base);
      if (migrated) appState = migrated;
    }

    // When the console is open in two windows (User Guide 5.1 dual-window setup),
    // a change saved in one window is loaded into the other, so neither window
    // overwrites the other's work. Each window keeps its own Trainer/Student view.
    window.addEventListener(`storage`, event => {
      if (event.key !== STORAGE_KEY || !event.newValue || hasNotebookApi(`setAppState`)) return;
      let incoming;
      try {
        incoming = JSON.parse(event.newValue);
      } catch (e) {
        return;
      }
      const migrated = migrateSavedState(incoming, appState);
      if (!migrated) return;
      migrated.perspective = appState.perspective;
      appState = migrated;
      renderAll();
    });

    // =========================================================================
    // FILE DOWNLOADS (outside Gemini Notebook)
    // =========================================================================
    function downloadTextFile(filename, content, contentType, options) {
      // The leading byte-order mark helps Windows Notepad show accents correctly
      // (left out for the JSON feedback files, which are read by the console).
      const bom = !(options && options.bom === false);
      const blob = new Blob(bom ? [`﻿`, content] : [content], { type: `${contentType};charset=utf-8` });
      const url = URL.createObjectURL(blob);
      const link = document.createElement(`a`);
      link.href = url;
      link.download = filename;
      link.style.display = `none`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }
