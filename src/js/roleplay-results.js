    // =========================================================================
    // ROLEPLAY PRACTICE RESULTS (works with the standalone Roleplay Practice app)
    // Trainer Cockpit: Import Roleplay Results → Completed Roleplays (Q18, W74).
    // Student Portal: Practice a Roleplay opens the app at the learner's level,
    // once ROLEPLAY_APP_URL is set (after the app has its web address, Q18).
    // The results file is plain JSON written by the app's Download Results.
    // AI-written text is always added with textContent, never as HTML.
    // =========================================================================
    const ROLEPLAY_APP_URL = `https://roleplay-practice-demo.netlify.app/`; // the demo, live since November 29, 2026 (fix 7)
    const ROLEPLAY_RESULTS_FORMAT = `roleplay-practice-results`;
    const ROLEPLAY_MAX_KEPT = 100;

    // Wording added in Phase 4 (W92–W95), approved by Sam on November 28, 2026.
    const ROLEPLAY_TEXT = {
      imported: title => `Roleplay imported: ${title}.`,                                                              // W92
      duplicate: `This roleplay is already in Completed Roleplays.`,                                                 // W93
      wrongFile: `This file can't be imported here. Please choose a results file downloaded from Roleplay Practice.`, // W94
      learner: `Learner`                                                                                              // W95
    };

    // ---- Checking an entry (from a file or from saved state) --------------------
    function cleanRoleplayEntry(e) {
      if (!isPlainObject(e)) return null;
      const str = (v, max) => (typeof v === `string` ? v.trim().slice(0, max) : ``);
      const list = (v, n, max) => (Array.isArray(v) ? v : []).map(x => str(x, max)).filter(Boolean).slice(0, n);
      const id = str(e.id, 40);
      if (!/^[a-z0-9-]{6,40}$/.test(id)) return null;
      const sc = isPlainObject(e.scenario) ? e.scenario : {};
      const scenario = {
        title: str(sc.title, 400), setting: str(sc.setting, 400), characterName: str(sc.characterName, 400),
        characterRole: str(sc.characterRole, 400), characterStyle: str(sc.characterStyle, 400), learnerRole: str(sc.learnerRole, 400),
        goal: str(sc.goal, 400), openingLine: str(sc.openingLine, 400),
        usefulPhrases: list(sc.usefulPhrases, 6, 160), successSignals: list(sc.successSignals, 6, 160)
      };
      if (!scenario.title || !scenario.characterName) return null;
      const messages = (Array.isArray(e.messages) ? e.messages : []).slice(0, 60)
        .filter(m => isPlainObject(m) && (m.role === `learner` || m.role === `character`) && str(m.text, 1500))
        .map(m => Object.assign({ role: m.role, text: str(m.text, 1500) }, m.simpler === true ? { simpler: true } : {},
          m.spoken === true && m.role === `learner` ? { spoken: true } : {}));
      const f = isPlainObject(e.feedback) ? e.feedback : {};
      const feedback = {
        summary: str(f.summary, 600),
        strengths: list(f.strengths, 3, 400),
        canDo: (Array.isArray(f.canDo) ? f.canDo : []).filter(isPlainObject)
          .map(c => ({ scale: str(c.scale, 120), statement: str(c.statement, 400) })).filter(c => c.scale && c.statement).slice(0, 3),
        priorities: (Array.isArray(f.priorities) ? f.priorities : []).filter(isPlainObject)
          .map(p => ({ learnerSaid: str(p.learnerSaid, 400), betterVersion: str(p.betterVersion, 400), why: str(p.why, 300) }))
          .filter(p => p.learnerSaid && p.betterVersion).slice(0, 3),
        nextStep: str(f.nextStep, 400),
        trainerNote: str(f.trainerNote, 800)
      };
      const validDay = v => (typeof v === `string` && parseLocalIsoDate(v) ? v : ``);
      return {
        id,
        completedOn: validDay(e.completedOn),
        importedOn: validDay(e.importedOn) || todayIso(),
        level: [`B1`, `B2`, `C1`].includes(e.level) ? e.level : ``,
        scenario,
        messages,
        feedback
      };
    }

    function cleanRoleplayList(list) {
      const seen = new Set();
      return (Array.isArray(list) ? list : []).map(cleanRoleplayEntry)
        .filter(e => e && !seen.has(e.id) && seen.add(e.id))
        .slice(0, ROLEPLAY_MAX_KEPT);
    }

    // ---- Import ---------------------------------------------------------------------
    function startRoleplayImport() {
      const input = document.getElementById(`import-roleplay-input`);
      if (!input) return;
      input.value = ``;
      input.click();
    }

    async function handleRoleplayImport(input) {
      const file = input.files && input.files[0];
      if (!file) return;
      showExchangeNotice(``);
      let raw = null;
      try {
        if (file.size <= 512 * 1024) raw = JSON.parse(String(await readFileText(file)).replace(/^﻿/, ``));
      } catch (e) {
        raw = null;
      }
      input.value = ``;
      const entry = isPlainObject(raw) && raw.format === ROLEPLAY_RESULTS_FORMAT && isPlainObject(raw.data)
        ? cleanRoleplayEntry(Object.assign({}, raw.data, { importedOn: todayIso() }))
        : null;
      if (!entry || !entry.feedback.summary) {
        showExchangeNotice(ROLEPLAY_TEXT.wrongFile, `warning`);
        return;
      }
      if (appState.roleplays.some(r => r.id === entry.id)) {
        showExchangeNotice(ROLEPLAY_TEXT.duplicate, `warning`);
        return;
      }
      appState.roleplays = [entry].concat(appState.roleplays).slice(0, ROLEPLAY_MAX_KEPT);
      renderRoleplayResults();
      persistState();
      showExchangeNotice(ROLEPLAY_TEXT.imported(entry.scenario.title), `positive`);
    }

    // ---- Completed Roleplays list (Trainer Cockpit) ----------------------------------
    function rrEl(tag, text, className) {
      const el = document.createElement(tag);
      if (className) el.className = className;
      if (text !== undefined) el.textContent = text;
      return el;
    }

    function rrBlock(heading, ...children) {
      const div = rrEl(`div`, undefined, `rr-block`);
      div.append(rrEl(`h4`, heading), ...children);
      return div;
    }

    function rrList(items) {
      const ul = rrEl(`ul`);
      items.forEach(t => ul.append(rrEl(`li`, t)));
      return ul;
    }

    function roleplayEntryView(r) {
      const details = rrEl(`details`, undefined, `rr-entry`);
      details.dataset.id = r.id;
      const summary = rrEl(`summary`);
      const date = r.completedOn ? formatLongDate(r.completedOn) : ``;
      summary.append(
        rrEl(`span`, r.scenario.title, `rr-title`),
        rrEl(`span`, [date, r.level ? `CEFR ${r.level}` : ``].filter(Boolean).join(` · `), `figure-sub`)
      );
      details.append(summary);

      const f = r.feedback;
      const body = rrEl(`div`, undefined, `rr-body`);
      body.append(rrBlock(`How it went`, rrEl(`p`, f.summary)));
      if (f.strengths.length) body.append(rrBlock(`What you did well`, rrList(f.strengths)));
      if (f.canDo.length) body.append(rrBlock(`What you can do`, rrList(f.canDo.map(c => `${c.statement} (${c.scale})`))));
      if (f.priorities.length) {
        const table = rrEl(`table`, undefined, `rr-table`);
        const head = rrEl(`tr`);
        [`You wrote`, `A more natural way`, `Why`].forEach(h => head.append(rrEl(`th`, h)));
        table.append(rrEl(`thead`), rrEl(`tbody`));
        table.tHead.append(head);
        f.priorities.forEach(p => {
          const tr = rrEl(`tr`);
          tr.append(rrEl(`td`, p.learnerSaid), rrEl(`td`, p.betterVersion), rrEl(`td`, p.why));
          table.tBodies[0].append(tr);
        });
        body.append(rrBlock(`Things to work on`, table));
      }
      if (f.nextStep) body.append(rrBlock(`Next time, try this`, rrEl(`p`, f.nextStep)));
      if (f.trainerNote) body.append(rrBlock(`Trainer note (not shown to the learner)`, rrEl(`p`, f.trainerNote)));

      const transcript = rrEl(`ol`, undefined, `rr-transcript`);
      if (r.scenario.openingLine && !(r.messages[0] && r.messages[0].text === r.scenario.openingLine)) {
        transcript.append(rrEl(`li`, `${r.scenario.characterName}: ${r.scenario.openingLine}`));
      }
      r.messages.forEach(m => {
        const who = m.role === `learner` ? ROLEPLAY_TEXT.learner : r.scenario.characterName;
        transcript.append(rrEl(`li`, `${who}${m.simpler ? ` (more simply)` : ``}${m.spoken ? ` (spoken)` : ``}: ${m.text}`));
      });
      body.append(rrBlock(`Full transcript`, transcript));
      body.append(rrBlock(`Scenario`, rrEl(`p`, [r.scenario.setting, r.scenario.goal ? `Goal: ${r.scenario.goal}` : ``].filter(Boolean).join(` `))));

      const remove = rrEl(`button`, `Remove`, `btn btn-secondary btn-sm`);
      remove.type = `button`;
      remove.addEventListener(`click`, () => removeRoleplayResult(r.id, remove));
      const row = rrEl(`div`, undefined, `btn-row`);
      row.append(remove);
      body.append(row);
      details.append(body);
      return details;
    }

    function renderRoleplayResults() {
      const section = document.getElementById(`roleplay-results`);
      if (!section) return; // learner edition
      // Shown in the Trainer Cockpit once at least one roleplay has been imported.
      section.hidden = appState.perspective !== `trainer` || appState.roleplays.length === 0;
      const list = document.getElementById(`roleplay-results-list`);
      const open = new Set([...list.querySelectorAll(`details[open]`)].map(d => d.dataset.id));
      list.replaceChildren(...appState.roleplays.map(roleplayEntryView));
      list.querySelectorAll(`details`).forEach(d => { d.open = open.has(d.dataset.id); });
    }

    // Remove asks for a second click to confirm, like Delete and Reset.
    function removeRoleplayResult(id, btn) {
      if (btn.dataset.armed !== `true`) {
        btn.dataset.armed = `true`;
        btn.textContent = `Confirm Remove`;
        setTimeout(() => {
          if (btn.isConnected && btn.dataset.armed === `true`) {
            btn.dataset.armed = `false`;
            btn.textContent = `Remove`;
          }
        }, 3500);
        return;
      }
      appState.roleplays = appState.roleplays.filter(r => r.id !== id);
      renderRoleplayResults();
      persistState();
    }

    // ---- Student Portal: Practice a Roleplay -----------------------------------------
    function roleplayAppLink() {
      if (!ROLEPLAY_APP_URL) return ``;
      // Roleplay Practice offers B1, B2 and C1: other levels open at the nearest one.
      const level = { A1: `B1`, A2: `B1`, C2: `C1` }[appState.cefr] || appState.cefr;
      return `${ROLEPLAY_APP_URL}#level=${encodeURIComponent(level)}`;
    }

    function openRoleplayPractice() {
      const link = roleplayAppLink();
      if (link) window.open(link, `_blank`, `noopener`);
    }
