    // =========================================================================
    // THE 7 COMMUNICATION TOOLS (A5)
    // Purposes from User Guide 3.3 Step 4; example phrases approved by Sam on
    // 2026-11-23 (T8–T12; Shift Gears and Say What? are the guide's own).
    // Trainer stars "Session focus" (several allowed); learner ticks
    // "Practiced this week" (cleared by Start New Week).
    // =========================================================================
    const COMMUNICATION_TOOLS = [
      { key: `showYourStuff`, name: `Show Your Stuff`, purpose: `Steer discussions toward pre-automated islands.`, example: `"That's a great question. It's exactly what we faced on our Lyon project last year."` },
      { key: `shiftGears`, name: `Shift Gears`, purpose: `Transition smoothly from unfamiliar territory using bridges.`, example: `"That raises an interesting parallel with our Q3 infrastructure..."` },
      { key: `simplify`, name: `Simplify, Simplify`, purpose: `Replace complex, fragile vocabulary with rock-solid automated phrasing under live fire.`, example: `"Put simply, it cost more because it took longer."` },
      { key: `breakAway`, name: `Break Away`, purpose: `Deliberately abandon French syntax when feeling trapped.`, example: `"Let me put that another way."` },
      { key: `embellish`, name: `Embellish It`, purpose: `Expand telegraphic answers into persuasive executive monologues.`, example: `"Yes, and to give you some context, this is the third quarter in a row that we've hit that target."` },
      { key: `baiting`, name: `Baiting`, purpose: `Plant provocative conversational hooks that prompt the listener to ask about an island.`, example: `"We learned that lesson the hard way in Singapore last year."` },
      { key: `sayWhat`, name: `Say What?`, purpose: `Deploy automatic cognitive buffer phrases to buy 1.0 second of processing time.`, example: `"Allow me to frame this in context..."` }
    ];

    // Keeps only known tools set to true (used when loading saved data).
    function pickToolFlags(obj) {
      const out = {};
      if (isPlainObject(obj)) COMMUNICATION_TOOLS.forEach(t => { if (obj[t.key] === true) out[t.key] = true; });
      return out;
    }

    function renderCommunicationTools() {
      const grid = document.getElementById(`tools-grid`);
      if (!grid) return;
      const isTrainer = appState.perspective === `trainer`;
      grid.innerHTML = COMMUNICATION_TOOLS.map(t => {
        const focus = !!appState.toolFocus[t.key];
        const practiced = !!appState.toolPracticed[t.key];
        return `
          <div class="tool-card ${focus ? `is-focus` : ``}" id="tool-${t.key}">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:var(--space-xs); flex-wrap:wrap;">
              <strong>${escapeHtml(t.name)}</strong>
              ${!isTrainer && focus ? `<span class="tag">★ Session focus</span>` : ``}
              ${isTrainer && practiced ? `<span class="tag tag-positive">✓ Practiced this week</span>` : ``}
            </div>
            <p class="figure-sub" style="margin:0;">${escapeHtml(t.purpose)}</p>
            <p class="tool-example">${escapeHtml(t.example)}</p>
            ${isTrainer
              ? `<button type="button" class="btn btn-secondary" id="tool-focus-${t.key}" aria-pressed="${focus}" onclick="toggleToolFocus('${t.key}')">${focus ? `★ Session focus` : `☆ Focus this session`}</button>`
              : `<label class="check-row"><input type="checkbox" id="tool-practiced-${t.key}" ${practiced ? `checked` : ``} onchange="toggleToolPracticed('${t.key}', this.checked)"> Practiced this week</label>`}
          </div>
        `;
      }).join(``);
    }

    function toggleToolFocus(key) {
      if (appState.toolFocus[key]) delete appState.toolFocus[key];
      else appState.toolFocus[key] = true;
      renderCommunicationTools();
      const btn = document.getElementById(`tool-focus-${key}`);
      if (btn) btn.focus();
      persistState();
    }

    function toggleToolPracticed(key, checked) {
      if (checked) appState.toolPracticed[key] = true;
      else delete appState.toolPracticed[key];
      persistState();
    }
