    // =========================================================================
    // LANGUAGE ISLAND STUDIO (A4): Life Audit + three-tier island builder
    // User Guide 3.3, Steps 1–3. Wording approved by Sam on 2026-11-23
    // (T14–T17, W25–W29).
    // =========================================================================

    // Words ending in a period that do not end a sentence
    const SENTENCE_ABBREVIATIONS = new Set([
      `e.g.`, `i.e.`, `etc.`, `vs.`, `approx.`, `mr.`, `mrs.`, `ms.`, `dr.`, `st.`, `no.`,
      `inc.`, `ltd.`, `co.`, `corp.`, `dept.`, `u.s.`, `u.k.`, `a.m.`, `p.m.`, `fig.`, `ref.`
    ]);

    // A guide only: counts sentence endings (. ! ?), skipping common
    // abbreviations and decimals; an unfinished last sentence also counts.
    function countSentences(text) {
      const tokens = String(text || ``).trim().split(/\s+/).filter(Boolean);
      let count = 0;
      tokens.forEach((token, i) => {
        const bare = token.replace(/["'”’)\]]+$/, ``);
        if (/[.!?…]$/.test(bare) && !SENTENCE_ABBREVIATIONS.has(bare.toLowerCase())) count += 1;
        else if (i === tokens.length - 1) count += 1;
      });
      return count;
    }

    function readIslandTiers() {
      const val = id => {
        const el = document.getElementById(id);
        return el ? el.value.trim() : ``;
      };
      return { core: val(`input-island-tier1`), narrative: val(`input-island-tier2`), viewpoint: val(`input-island-tier3`) };
    }

    function combineIslandTiers(tiers) {
      return [tiers.core, tiers.narrative, tiers.viewpoint].map(t => String(t || ``).trim()).filter(Boolean).join(` `);
    }

    function sentenceGuidance(n) {
      if (n === 0 || (n >= 3 && n <= 5)) return ``;
      return `This passage has ${n} sentence${n === 1 ? `` : `s`}. Islands work best with 3–5, so they stay automatic under pressure.`;
    }

    // Live "Combined Passage" preview, sentence counter and 3–5 sentence guidance.
    function updateIslandPreview() {
      const passage = combineIslandTiers(readIslandTiers());
      const n = countSentences(passage);
      const preview = document.getElementById(`island-combined-preview`);
      if (preview) preview.textContent = passage;
      const counter = document.getElementById(`island-sentence-count`);
      if (counter) counter.textContent = `${n} sentence${n === 1 ? `` : `s`}`;
      const warn = document.getElementById(`island-sentence-warning`);
      if (warn) {
        const text = sentenceGuidance(n);
        warn.textContent = text;
        warn.hidden = !text;
      }
    }

    // -------------------------------------------------------------------------
    // Life Audit
    // -------------------------------------------------------------------------
    function renderLifeAudit() {
      const list = document.getElementById(`life-audit-list`);
      if (!list) return;
      if (!appState.lifeAudit.length) {
        list.innerHTML = `<div class="inline-notice">No Life Audit entries yet.</div>`;
        return;
      }
      list.innerHTML = appState.lifeAudit.map(e => `
        <div class="island-card" id="audit-${escapeHtml(e.id)}">
          <div style="display:flex; align-items:baseline; gap:var(--space-sm); flex-wrap:wrap;">
            <span class="mono-readout" style="min-width:auto; text-align:left;">${escapeHtml(e.date)}</span>
            <strong>${escapeHtml(e.situation || `—`)}</strong>
          </div>
          ${e.who ? `<div style="font-size:0.875rem;"><span class="field-label" style="display:inline;">Who With:</span> ${escapeHtml(e.who)}</div>` : ``}
          ${e.said ? `<div style="font-size:0.875rem;"><span class="field-label" style="display:inline;">What I Needed to Say:</span> ${escapeHtml(e.said)}</div>` : ``}
          <div class="btn-row">
            <button type="button" class="btn btn-secondary" onclick="turnAuditIntoIsland('${escapeHtml(e.id)}')">Turn into Island</button>
            <button type="button" class="btn btn-secondary" onclick="removeLifeAuditEntry('${escapeHtml(e.id)}')">Remove</button>
          </div>
        </div>
      `).join(``);
    }

    function addLifeAuditEntry() {
      const field = id => document.getElementById(id);
      const situation = field(`input-audit-situation`).value.trim();
      const who = field(`input-audit-who`).value.trim();
      const said = field(`input-audit-said`).value.trim();
      if (!situation && !who && !said) return;
      appState.lifeAudit.unshift({ id: `audit-${Date.now()}`, date: todayIso(), situation: situation, who: who, said: said });
      [`input-audit-situation`, `input-audit-who`, `input-audit-said`].forEach(id => { field(id).value = ``; });
      renderLifeAudit();
      persistState();
    }

    function removeLifeAuditEntry(id) {
      appState.lifeAudit = appState.lifeAudit.filter(e => e.id !== id);
      renderLifeAudit();
      persistState();
    }

    // Copies an entry into the island builder: Situation → topic, "What I Needed to Say" → Tier 1.
    function turnAuditIntoIsland(id) {
      const entry = appState.lifeAudit.find(e => e.id === id);
      if (!entry) return;
      const set = (elId, value) => {
        const el = document.getElementById(elId);
        if (el) el.value = value;
      };
      set(`input-island-title`, entry.situation);
      set(`input-island-tier1`, entry.said);
      set(`input-island-tier2`, ``);
      set(`input-island-tier3`, ``);
      set(`input-island-bridge`, ``);
      updateIslandPreview();
      const msg = document.getElementById(`island-form-msg`);
      if (msg) {
        msg.style.color = `var(--secondary)`;
        msg.textContent = `Copied into the island builder: shape it into 3–5 sentences and add a bridge question.`;
      }
      const tier1 = document.getElementById(`input-island-tier1`);
      if (tier1) {
        tier1.scrollIntoView({ block: `center` });
        tier1.focus();
      }
    }
