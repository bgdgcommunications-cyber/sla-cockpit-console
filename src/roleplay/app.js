    // =========================================================================
    // ROLEPLAY PRACTICE: the page (Phase 2: access, notice, scenarios)
    // Order of screens: access code (W65) → first-use notice (W66) →
    // choose or describe a scenario (W67) → scenario card (W68).
    // The conversation (W69–W70) and feedback (W71–W72) come in later phases.
    // Text from the AI is always set with textContent, never as HTML.
    // =========================================================================

    // Ready-made scenarios (the demo package, Phase 5). One per level, written to the
    // approved scenario card format (R3). Demo content: Sam will adjust them later.
    const RP_LIBRARY = [
      {
        level: `B1`,
        scenario: {
          title: `Rescheduling a client meeting`,
          setting: `You have a meeting with a client on Thursday at 10:00, but you now have to visit a construction site that day. You call the client to move the meeting.`,
          characterName: `Mark Davies`,
          characterRole: `office manager at Northgate Logistics, a fictional transport company`,
          characterStyle: `Friendly and patient, but busy. He is only free on some days next week, so the learner must suggest options.`,
          learnerRole: `You are a project coordinator at an engineering company in Lyon.`,
          goal: `Move Thursday's meeting to another day and confirm the new date and time.`,
          openingLine: `Hello, Mark Davies speaking. How can I help you?`,
          usefulPhrases: [
            `I'm calling about our meeting on Thursday.`,
            `I'm sorry, but I can't come because…`,
            `Would Monday or Tuesday work for you?`,
            `Let me confirm: …`,
            `Thank you for your understanding.`
          ],
          successSignals: [
            `A new date and time are agreed.`,
            `The learner explains the reason politely and confirms the details.`
          ]
        }
      },
      {
        level: `B2`,
        scenario: {
          title: `Negotiating a deadline extension`,
          setting: `Your team is preparing a marketing campaign for a client's new product. A supplier delay means you need two more weeks. The client's launch date is close, so this is a sensitive call.`,
          characterName: `Jennifer Walsh`,
          characterRole: `head of communications at Brightway, a fictional retail chain`,
          characterStyle: `Direct and results-focused, under pressure from her own management. Open to a reasonable compromise if she hears a clear plan.`,
          learnerRole: `You are the project lead at the marketing agency running the campaign.`,
          goal: `Get two extra weeks for the full campaign while keeping the client confident in your team.`,
          openingLine: `Hi, thanks for calling. I hope this is good news about the campaign?`,
          usefulPhrases: [
            `I'd like to discuss the timeline for the campaign.`,
            `The main reason is that…`,
            `What if we delivered the social media part first, and…?`,
            `I understand your concern, but…`,
            `Could we agree on…?`
          ],
          successSignals: [
            `The learner explains the reason for the delay and offers a concrete plan.`,
            `The client agrees to a new timeline or a compromise.`
          ]
        }
      },
      {
        level: `C1`,
        scenario: {
          title: `Defending a training budget`,
          setting: `You are asking the finance director to approve next year's budget for an English training program for 40 employees who work with international clients. Budgets are tight, and he has questioned training costs before.`,
          characterName: `Thomas Bennett`,
          characterRole: `finance director at Calderon Group, a fictional engineering company`,
          characterStyle: `Analytical and courteous, but skeptical. He asks for figures, pushes back on vague claims and expects a measurable return.`,
          learnerRole: `You are the head of learning and development at Calderon Group.`,
          goal: `Persuade the finance director to approve the budget, or at least agree to a pilot with clear success measures.`,
          openingLine: `Thanks for coming. I've read your proposal, and frankly I'm not convinced we need to spend this much on language training. Convince me.`,
          usefulPhrases: [
            `If I may put this in context…`,
            `The return on this investment would show in…`,
            `I take your point, although…`,
            `What I'd propose is a phased approach…`,
            `Would you be open to a pilot, measured against…?`
          ],
          successSignals: [
            `The learner answers the cost objection with concrete benefits or measures.`,
            `The director approves the budget or agrees to a pilot with clear success measures.`
          ]
        }
      }
    ];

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
        rpSaveState();
        rpRender();
      }
      rpShowStatus(err && err.message ? err.message : RP_MESSAGES.other, `error`);
    }

    // ---- Which screen is showing ---------------------------------------------
    function rpRender() {
      const unlocked = !!rpState.accessCode;
      const ready = unlocked && rpState.noticeAccepted;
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
      rpState.level = item.level;
      rpState.scenario = card;
      rpState.scenarioSource = `library`;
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
        await rpCall(`check`);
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
        label.textContent = original;
      }
    }

    function rpNewScenario() {
      rpState.scenario = null;
      rpState.scenarioSource = ``;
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
      rpEl(`rp-e-usefulPhrases`).value = card.usefulPhrases.join(`\n`);
      rpEl(`rp-e-successSignals`).value = card.successSignals.join(`\n`);
      rpEl(`rp-edit-error`).hidden = true;
      rpEl(`rp-card-view`).hidden = true;
      rpEl(`rp-scenario-actions`).hidden = true;
      rpEl(`rp-link-box`).hidden = true;
      rpEl(`rp-card-edit`).hidden = false;
      rpEl(`rp-e-title`).focus();
    }

    function rpSaveEdit(event) {
      event.preventDefault();
      const draft = {};
      RP_EDIT_FIELDS.forEach(f => { draft[f] = rpEl(`rp-e-${f}`).value; });
      const lines = id => rpEl(id).value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      draft.usefulPhrases = lines(`rp-e-usefulPhrases`);
      draft.successSignals = lines(`rp-e-successSignals`);
      const card = rpCleanScenario(draft);
      if (!card) {
        const error = rpEl(`rp-edit-error`);
        error.textContent = RP_TEXT.editError;
        error.hidden = false;
        return;
      }
      rpState.scenario = card;
      rpSaveState();
      rpRenderScenario();
    }

    function rpCancelEdit() {
      rpRenderScenario();
    }

    // ---- Trainer: copy the learner link (W74) -----------------------------------
    async function rpCopyLink() {
      const link = rpBuildLearnerLink(rpState.scenario, rpState.level);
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

      rpEl(`rp-unlock-form`).addEventListener(`submit`, rpUnlock);
      rpEl(`rp-notice-accept`).addEventListener(`click`, rpAcceptNotice);
      rpEl(`rp-notice-cancel`).addEventListener(`click`, rpCancelNotice);
      document.querySelectorAll(`.rp-levels .seg-btn`).forEach(btn => {
        btn.addEventListener(`click`, () => rpSetLevel(btn.dataset.level));
      });
      rpEl(`rp-brief`).addEventListener(`input`, rpUpdateCounter);
      rpEl(`rp-create-form`).addEventListener(`submit`, rpCreateScenario);
      rpEl(`rp-new-scenario`).addEventListener(`click`, rpNewScenario);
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
      if (badLink) rpShowStatus(RP_TEXT.badLink, `error`);
      if (window.lucide) window.lucide.createIcons();
    }

    // Reads a learner link (#s=…) or a level (#level=…) from the address.
    // Returns true if the link was damaged.
    function rpApplyLink() {
      if (!location.hash) return false;
      const link = rpReadLink(location.hash);
      if (link.level) rpState.level = link.level;
      if (link.scenario) {
        rpState.scenario = link.scenario;
        rpState.scenarioSource = `link`;
        rpState.conversation = null;
        rpEl(`rp-link-box`).hidden = true;
      }
      // The link has been read and saved; tidy the address so a reload doesn't reapply it.
      history.replaceState(null, ``, location.pathname + location.search);
      rpSaveState();
      return link.badLink;
    }

    if (document.readyState === `loading`) document.addEventListener(`DOMContentLoaded`, rpInit);
    else rpInit();
