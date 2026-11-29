    // =========================================================================
    // ROLEPLAY PRACTICE: the page (Phase 2: access, notice, scenarios)
    // Order of screens: access code (W65) → first-use notice (W66) →
    // choose or describe a scenario (W67) → scenario card (W68).
    // The conversation (W69–W70) and feedback (W71–W72) come in later phases.
    // Text from the AI is always set with textContent, never as HTML.
    // =========================================================================

    // Ready-made scenarios (the demo package). The single copy lives in
    // netlify/roleplay/library.mjs; the build writes it here.
    const RP_LIBRARY = /* @roleplay-library */ [];

    // Wording added in Phase 2 (W75–W80), approved by Sam on November 28, 2026.
    const RP_TEXT = {
      badLink: `This scenario link doesn't work. Please ask your trainer for a new one.`,          // W75
      creating: `Creating your scenario… This can take up to 20 seconds.`,                         // W76
      creatingButton: `Creating…`,                                                                  // W76
      copyManually: `Copy the link below and send it to your learner.`,                             // W77
      editError: `Please fill in every field (the character's style is optional), with at most 6 phrases and 6 signs of success.`, // W78
      checking: `Checking…`                                                                         // W79
    };

    const rpEl = id => document.getElementById(id);

    // ---- Messages -----------------------------------------------------------
    function rpShowStatus(message, kind = `info`) {
      const box = rpEl(`rp-status`);
      box.textContent = message;
      box.classList.toggle(`is-error`, kind === `error`);
      box.classList.toggle(`is-working`, kind === `working`);
      box.hidden = false;
    }

    function rpClearStatus() {
      const box = rpEl(`rp-status`);
      box.hidden = true;
      box.textContent = ``;
    }

    function rpHandleError(err) {
      if (err && err.code === `access_code`) {
        rpState.accessCode = ``;
        rpState.trainerCode = false;
        rpSaveState();
        rpRender();
      }
      rpShowStatus(err && err.message ? err.message : RP_MESSAGES.other, `error`);
    }

    // ---- Which screen is showing ---------------------------------------------
    function rpRender() {
      const unlocked = !!rpState.accessCode;
      const ready = unlocked && rpState.noticeAccepted;
      rpEl(`rp-logout`).hidden = !unlocked;
      if (!unlocked) rpEl(`rp-logout-confirm`).hidden = true;
      rpEl(`rp-unlock`).hidden = unlocked;
      rpEl(`rp-notice`).hidden = !unlocked || rpState.noticeAccepted;
      rpEl(`rp-setup`).hidden = !ready || !!rpState.scenario;
      rpEl(`rp-scenario`).hidden = !ready || !rpState.scenario;
      if (ready && !rpState.scenario) rpRenderSetup();
      if (ready && rpState.scenario) rpRenderScenario();
      if (ready && rpState.scenario) {
        rpRenderChat();
        rpRenderFeedback();
      } else {
        rpEl(`rp-chat`).hidden = true;
        rpEl(`rp-feedback`).hidden = true;
      }
    }

    function rpRenderSetup() {
      document.querySelectorAll(`.rp-levels .seg-btn`).forEach(btn => {
        btn.setAttribute(`aria-pressed`, String(btn.dataset.level === rpState.level));
      });
      rpEl(`rp-library`).hidden = RP_LIBRARY.length === 0;
      rpRenderLibrary();
      const heading = rpState.trainerMode ? `Trainer brief`
        : (RP_LIBRARY.length ? `Or describe your own situation` : `Describe your own situation`);
      rpEl(`rp-create-heading`).textContent = heading;
      rpEl(`rp-brief-label`).textContent = heading;
      rpEl(`rp-create-label`).textContent = rpState.trainerMode ? `Create Scenario` : `Create My Scenario`;
      if (rpState.trainerMode) {
        rpEl(`rp-brief`).placeholder = `Example: B1, sales manager. A client is unhappy about a late delivery and wants a discount.`; // W80
      }
      rpUpdateCounter();
    }

    function rpRenderLibrary() {
      rpEl(`rp-library-list`).replaceChildren(...RP_LIBRARY.map((item, i) => {
        const btn = document.createElement(`button`);
        btn.type = `button`;
        btn.dataset.index = String(i);
        const head = document.createElement(`span`);
        head.className = `rp-library-head`;
        const title = document.createElement(`strong`);
        title.textContent = item.scenario.title;
        const tag = document.createElement(`span`);
        tag.className = `tag tag-petrol`;
        tag.textContent = `CEFR ${item.level}`;
        head.append(title, tag);
        const goal = document.createElement(`span`);
        goal.className = `rp-muted rp-block`;
        goal.textContent = item.scenario.goal;
        btn.append(head, goal);
        btn.addEventListener(`click`, () => rpChooseLibrary(i));
        return btn;
      }));
    }

    // A ready-made scenario is written for one level, so choosing it sets that level.
    function rpChooseLibrary(index) {
      const item = RP_LIBRARY[index];
      const card = item && rpCleanScenario(item.scenario);
      if (!card) return;
      if (rpBusy) return;
      rpState.level = item.level;
      rpState.scenario = card;
      rpState.scenarioSource = `library`;
      rpState.signature = ``; // the server recognizes ready-made scenarios
      rpState.conversation = null;
      rpSaveState();
      rpClearStatus();
      rpRender();
      rpEl(`rp-scenario`).scrollIntoView({ block: `start` });
    }

    function rpUpdateCounter() {
      rpEl(`rp-brief-count`).textContent = `${rpEl(`rp-brief`).value.length} / ${RP_LIMITS.briefChars}`;
    }

    function rpFillList(listEl, items) {
      listEl.replaceChildren(...items.map(text => {
        const li = document.createElement(`li`);
        li.textContent = text;
        return li;
      }));
    }

    function rpRenderScenario() {
      const card = rpState.scenario;
      rpEl(`rp-scenario-title`).textContent = card.title;
      rpEl(`rp-scenario-level`).textContent = `CEFR ${rpState.level}`;
      rpEl(`rp-v-setting`).textContent = card.setting;
      rpEl(`rp-v-learnerRole`).textContent = card.learnerRole;
      rpEl(`rp-v-character`).textContent = `${card.characterName}, ${card.characterRole}`;
      rpEl(`rp-v-characterStyle`).textContent = card.characterStyle;
      rpEl(`rp-v-goal`).textContent = card.goal;
      rpFillList(rpEl(`rp-v-phrases`), card.usefulPhrases);
      rpEl(`rp-v-openingLine`).textContent = card.openingLine;
      rpFillList(rpEl(`rp-v-signals`), card.successSignals);
      document.querySelectorAll(`.rp-trainer-only`).forEach(el => {
        if (el.id === `rp-link-box`) return; // shown only after Copy Learner Link
        el.hidden = !rpState.trainerMode;
      });
      rpEl(`rp-card-view`).hidden = false;
      rpEl(`rp-card-edit`).hidden = true;
      rpEl(`rp-scenario-actions`).hidden = false;

      // During a roleplay the card is compact (goal and useful phrases stay visible),
      // and the scenario can't be edited, so the conversation always matches it.
      const inRoleplay = !!rpState.conversation;
      rpEl(`rp-start`).hidden = inRoleplay;
      rpEl(`rp-edit-btn`).hidden = !rpState.trainerMode || inRoleplay;
      rpEl(`rp-toggle-card`).hidden = !inRoleplay;
      rpApplyCardView();
    }

    // During a roleplay the card starts compact; "Show full scenario" opens it (W84).
    let rpCardExpanded = false;

    function rpApplyCardView() {
      const expanded = !rpState.conversation || rpCardExpanded;
      rpEl(`rp-scenario`).classList.toggle(`is-compact`, !expanded);
      const toggle = rpEl(`rp-toggle-card`);
      toggle.setAttribute(`aria-expanded`, String(expanded));
      toggle.textContent = expanded ? `Hide full scenario` : `Show full scenario`;
    }

    // ---- Access code (W65) -----------------------------------------------------
    async function rpUnlock(event) {
      event.preventDefault();
      const input = rpEl(`rp-code`);
      const code = input.value.trim();
      if (!code) { input.focus(); return; }
      const btn = rpEl(`rp-unlock-btn`);
      btn.disabled = true;
      rpShowStatus(RP_TEXT.checking, `working`);
      rpState.accessCode = code;
      try {
        const data = await rpCall(`check`);
        rpState.trainerCode = data.trainer === true;
        rpSaveState();
        rpClearStatus();
        input.value = ``;
        rpRender();
      } catch (err) {
        rpState.accessCode = ``;
        rpHandleError(err);
      } finally {
        btn.disabled = false;
      }
    }

    // ---- First-use notice (W66) ------------------------------------------------
    function rpAcceptNotice() {
      rpState.noticeAccepted = true;
      rpSaveState();
      rpEl(`rp-notice-cancelled`).hidden = true;
      rpRender();
    }

    function rpCancelNotice() {
      rpEl(`rp-notice-cancelled`).hidden = false;
    }

    // ---- Level and scenario creation (W67) ------------------------------------
    function rpSetLevel(level) {
      if (!RP_LEVELS.includes(level)) return;
      rpState.level = level;
      rpSaveState();
      rpRenderSetup();
    }

    async function rpCreateScenario(event) {
      event.preventDefault();
      const briefEl = rpEl(`rp-brief`);
      const brief = briefEl.value.trim();
      if (!brief) { briefEl.focus(); return; }
      const btn = rpEl(`rp-create-btn`);
      const label = rpEl(`rp-create-label`);
      const original = label.textContent;
      btn.disabled = true;
      rpEl(`rp-library-list`).querySelectorAll(`button`).forEach(b => { b.disabled = true; });
      label.textContent = RP_TEXT.creatingButton;
      rpShowStatus(RP_TEXT.creating, `working`);
      try {
        const data = await rpCall(`scenario`, {
          level: rpState.level,
          source: rpState.trainerMode ? `trainer` : `learner`,
          brief
        });
        const card = rpCleanScenario(data.scenario);
        if (!card) throw new RpApiError(`other`, RP_MESSAGES.other);
        rpState.scenario = card;
        rpState.scenarioSource = rpState.trainerMode ? `trainer` : `learner`;
        rpState.signature = rpCleanSignature(data.signature);
        rpState.conversation = null;
        rpSaveState();
        rpClearStatus();
        briefEl.value = ``;
        rpRender();
        rpEl(`rp-scenario`).scrollIntoView({ block: `start` });
      } catch (err) {
        rpHandleError(err);
      } finally {
        btn.disabled = false;
        rpEl(`rp-library-list`).querySelectorAll(`button`).forEach(b => { b.disabled = false; });
        label.textContent = original;
      }
    }

    function rpNewScenario() {
      if (rpBusy || rpVoice.state === `transcribing`) return; // a reply, feedback or transcription is on its way
      rpCancelRecording();
      rpStopListening();
      rpForgetRecordings();
      rpState.scenario = null;
      rpState.scenarioSource = ``;
      rpState.signature = ``;
      rpState.conversation = null;
      if (typeof rpHideHints === `function`) rpHideHints();
      rpSaveState();
      rpEl(`rp-link-box`).hidden = true;
      rpClearStatus();
      rpRender();
    }

    // ---- Trainer: edit the card ---------------------------------------------
    const RP_EDIT_FIELDS = [`title`, `setting`, `learnerRole`, `characterName`, `characterRole`, `characterStyle`, `goal`, `openingLine`];

    function rpStartEdit() {
      const card = rpState.scenario;
      RP_EDIT_FIELDS.forEach(f => { rpEl(`rp-e-${f}`).value = card[f]; });
      rpEl(`rp-e-characterVoice`).value = card.characterVoice === `male` ? `male` : `female`;
      rpEl(`rp-e-usefulPhrases`).value = card.usefulPhrases.join(`\n`);
      rpEl(`rp-e-successSignals`).value = card.successSignals.join(`\n`);
      rpEl(`rp-edit-error`).hidden = true;
      rpEl(`rp-card-view`).hidden = true;
      rpEl(`rp-scenario-actions`).hidden = true;
      rpEl(`rp-link-box`).hidden = true;
      rpEl(`rp-card-edit`).hidden = false;
      rpEl(`rp-e-title`).focus();
    }

    async function rpSaveEdit(event) {
      event.preventDefault();
      const draft = {};
      RP_EDIT_FIELDS.forEach(f => { draft[f] = rpEl(`rp-e-${f}`).value; });
      const lines = id => rpEl(id).value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      draft.characterVoice = rpEl(`rp-e-characterVoice`).value === `male` ? `male` : `female`;
      draft.usefulPhrases = lines(`rp-e-usefulPhrases`);
      draft.successSignals = lines(`rp-e-successSignals`);
      const card = rpCleanScenario(draft);
      if (!card) {
        const error = rpEl(`rp-edit-error`);
        error.textContent = RP_TEXT.editError;
        error.hidden = false;
        return;
      }
      // The server signs the edited card, so learners can use it (trainer code only).
      const save = rpEl(`rp-edit-save`);
      save.disabled = true;
      try {
        const data = await rpCall(`sign`, { level: rpState.level, scenario: card });
        const signedCard = rpCleanScenario(data.scenario);
        if (!signedCard) throw new RpApiError(`other`, RP_MESSAGES.other);
        rpState.scenario = card; // kept as typed; the server fills in an empty style the same way each time
        rpState.signature = rpCleanSignature(data.signature);
        rpSaveState();
        rpClearStatus();
        rpRenderScenario();
      } catch (err) {
        const error = rpEl(`rp-edit-error`);
        error.textContent = err && err.message ? err.message : RP_MESSAGES.other;
        error.hidden = false;
        if (err && err.code === `access_code`) rpHandleError(err);
      } finally {
        save.disabled = false;
      }
    }

    function rpCancelEdit() {
      rpRenderScenario();
    }

    // ---- Trainer: copy the learner link (W74) -----------------------------------
    async function rpCopyLink() {
      const link = rpBuildLearnerLink(rpState.scenario, rpState.level, rpState.signature);
      const input = rpEl(`rp-link`);
      const note = rpEl(`rp-link-copied`);
      input.value = link;
      rpEl(`rp-link-box`).hidden = false;
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(link);
          copied = true;
        }
      } catch (err) { copied = false; }
      if (!copied) {
        input.focus();
        input.select();
        try { copied = document.execCommand(`copy`); } catch (err) { copied = false; }
      }
      note.textContent = copied ? `Link copied. Send it to your learner.` : RP_TEXT.copyManually;
    }

    // ---- Start ------------------------------------------------------------------
    function rpInit() {
      rpState.trainerMode = new URLSearchParams(location.search).get(`mode`) === `trainer`;
      rpEl(`rp-mode-meta`).hidden = !rpState.trainerMode;
      rpLoadState();

      const badLink = rpApplyLink();
      const pendingText = rpRecoverPendingMessage();

      rpEl(`rp-unlock-form`).addEventListener(`submit`, rpUnlock);
      rpEl(`rp-notice-accept`).addEventListener(`click`, rpAcceptNotice);
      rpEl(`rp-notice-cancel`).addEventListener(`click`, rpCancelNotice);
      document.querySelectorAll(`.rp-levels .seg-btn`).forEach(btn => {
        btn.addEventListener(`click`, () => rpSetLevel(btn.dataset.level));
      });
      rpEl(`rp-brief`).addEventListener(`input`, rpUpdateCounter);
      rpEl(`rp-create-form`).addEventListener(`submit`, rpCreateScenario);
      rpEl(`rp-new-scenario`).addEventListener(`click`, () => rpGuardDiscard(rpEl(`rp-new-scenario`), `rp-discard-note-card`, rpNewScenario));
      rpEl(`rp-link-open`).addEventListener(`click`, rpOpenPendingLink);
      rpEl(`rp-link-stay`).addEventListener(`click`, rpStayHere);
      rpEl(`rp-privacy-link`).addEventListener(`click`, rpTogglePrivacy);
      rpEl(`rp-clear`).addEventListener(`click`, () => { rpEl(`rp-clear-confirm`).hidden = false; rpEl(`rp-clear-no`).focus(); });
      rpEl(`rp-clear-no`).addEventListener(`click`, () => { rpEl(`rp-clear-confirm`).hidden = true; });
      rpEl(`rp-clear-yes`).addEventListener(`click`, rpClearBrowser);
      rpEl(`rp-logout`).addEventListener(`click`, rpLogOut);
      rpEl(`rp-logout-yes`).addEventListener(`click`, rpFinishLogOut);
      rpEl(`rp-logout-no`).addEventListener(`click`, () => { rpEl(`rp-logout-confirm`).hidden = true; });
      rpEl(`rp-edit-btn`).addEventListener(`click`, rpStartEdit);
      rpEl(`rp-card-edit`).addEventListener(`submit`, rpSaveEdit);
      rpEl(`rp-edit-cancel`).addEventListener(`click`, rpCancelEdit);
      rpEl(`rp-copy-link`).addEventListener(`click`, rpCopyLink);
      rpEl(`rp-toggle-card`).addEventListener(`click`, () => {
        rpCardExpanded = !rpCardExpanded;
        rpApplyCardView();
      });
      rpInitChat();
      rpInitFeedback();

      // A link pasted into a tab where the app is already open.
      window.addEventListener(`hashchange`, () => {
        rpClearStatus();
        const bad = rpApplyLink();
        rpRender();
        if (bad) rpShowStatus(RP_TEXT.badLink, `error`);
      });

      rpRender();
      if (pendingText) {
        rpEl(`rp-message`).value = pendingText;
        rpUpdateMessageCounter();
      }
      if (badLink) rpShowStatus(RP_TEXT.badLink, `error`);
      if (window.lucide) window.lucide.createIcons();
    }

    // If the page was closed or reloaded while a reply was on its way, the learner's
    // last message has no answer. It goes back into the message box, ready to send again.
    function rpRecoverPendingMessage() {
      const conv = rpState.conversation;
      if (!conv || conv.ended) return ``;
      const last = conv.messages[conv.messages.length - 1];
      if (!last || last.role !== `learner`) return ``;
      conv.messages.pop();
      rpSaveState();
      return last.text;
    }

    // Reads a learner link (#s=…) or a level (#level=…) from the address.
    // Returns true if the link was damaged.
    function rpApplyLink() {
      if (!location.hash) return false;
      const link = rpReadLink(location.hash);
      // The link has been read; tidy the address so a reload doesn't reapply it.
      history.replaceState(null, ``, location.pathname + location.search);
      if (link.scenario) {
        const same = rpState.scenario && link.level === rpState.level &&
          JSON.stringify(rpCleanScenario(link.scenario)) === JSON.stringify(rpCleanScenario(rpState.scenario));
        if (same) {
          // Q25: reopening the same link keeps the roleplay as it is.
          if (link.signature) rpState.signature = link.signature;
        } else if (rpNeedsProtection()) {
          // Q25: a different link while a roleplay hasn't been downloaded: ask first (W101).
          rpPendingLink = link;
          rpEl(`rp-link-confirm`).hidden = false;
          return link.badLink;
        } else {
          rpUseLink(link);
        }
      } else if (link.level && !rpState.scenario) {
        // A level link (#level=B1, from the Cockpit) only sets the level on the start screen,
        // so a scenario already open keeps the level it was signed for.
        rpState.level = link.level;
      }
      rpSaveState();
      return link.badLink;
    }

    function rpUseLink(link) {
      rpState.level = link.level;
      rpState.scenario = link.scenario;
      rpState.scenarioSource = `link`;
      rpState.signature = link.signature;
      rpState.conversation = null;
      rpEl(`rp-link-box`).hidden = true;
    }

    // ---- Q25: protecting a roleplay that hasn't been downloaded ---------------------
    let rpPendingLink = null;

    function rpNeedsProtection() {
      const conv = rpState.conversation;
      return !!conv && rpLearnerTurns(conv) > 0 && !conv.downloaded;
    }

    // First click: the button asks for confirmation (W100); second click: go ahead.
    function rpGuardDiscard(btn, noteId, proceed) {
      if (rpBusy) return;
      if (!rpNeedsProtection() || btn.dataset.armed === `true`) {
        rpDisarm(btn, noteId);
        proceed();
        return;
      }
      btn.dataset.armed = `true`;
      btn.querySelector(`.rp-btn-label`).textContent = `Confirm: Discard This Roleplay`;
      rpEl(noteId).hidden = false;
      clearTimeout(btn.rpTimer);
      btn.rpTimer = setTimeout(() => rpDisarm(btn, noteId), 8000);
    }

    function rpDisarm(btn, noteId) {
      clearTimeout(btn.rpTimer);
      btn.dataset.armed = `false`;
      btn.querySelector(`.rp-btn-label`).textContent = btn.dataset.label;
      rpEl(noteId).hidden = true;
    }

    function rpOpenPendingLink() {
      if (rpPendingLink) rpUseLink(rpPendingLink);
      rpPendingLink = null;
      rpEl(`rp-link-confirm`).hidden = true;
      rpSaveState();
      rpRender();
    }

    function rpStayHere() {
      rpPendingLink = null;
      rpEl(`rp-link-confirm`).hidden = true;
    }

    // ---- Q26: Privacy, and Q27: Clear This Browser -----------------------------------
    function rpTogglePrivacy() {
      const section = rpEl(`rp-privacy`);
      const open = section.hidden;
      section.hidden = !open;
      rpEl(`rp-privacy-link`).setAttribute(`aria-expanded`, String(open));
      if (open) {
        section.scrollIntoView({ block: `start` });
        rpEl(`rp-privacy-title`).focus();
      }
    }

    function rpClearBrowser() {
      rpCancelRecording();
      rpStopListening();
      rpForgetRecordings();
      rpVoice.spokenDraft = false;
      try { localStorage.removeItem(RP_STORAGE_KEY); } catch (err) { /* nothing saved */ }
      Object.assign(rpState, {
        accessCode: ``, noticeAccepted: false, trainerCode: false, autoRead: true, level: `B2`,
        scenario: null, scenarioSource: ``, signature: ``, conversation: null
      });
      rpEl(`rp-autoread`).checked = true;
      rpPendingLink = null;
      rpEl(`rp-link-confirm`).hidden = true;
      rpEl(`rp-clear-confirm`).hidden = true;
      rpEl(`rp-logout-confirm`).hidden = true;
      rpEl(`rp-message`).value = ``;
      rpEl(`rp-brief`).value = ``;
      rpEl(`rp-link-box`).hidden = true;
      rpHideHints();
      rpClearStatus();
      rpRender();
      rpEl(`rp-code`).focus();
    }

    // ---- Log Out (fix 1) -----------------------------------------------------------
    // Removes the access code and the roleplay saved in this browser (like Clear This Browser),
    // asking first if the roleplay hasn't been downloaded.
    function rpLogOut() {
      if (rpBusy || rpVoice.state === `transcribing`) return;
      if (rpNeedsProtection()) {
        rpEl(`rp-logout-confirm`).hidden = false;
        rpEl(`rp-logout-no`).focus();
        return;
      }
      rpFinishLogOut();
    }

    function rpFinishLogOut() {
      rpClearBrowser();
      rpShowStatus(`You've logged out. Enter an access code to start again.`);
    }

    if (document.readyState === `loading`) document.addEventListener(`DOMContentLoaded`, rpInit);
    else rpInit();
