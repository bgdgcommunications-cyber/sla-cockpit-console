    // =========================================================================
    // ROLEPLAY PRACTICE: the conversation (Phase 3)
    // Send (reply), Say That More Simply (rephrase), Give Me a Hint (hint),
    // End and Get Feedback, Start Again. The feedback report comes in Phase 4.
    // =========================================================================

    // Wording added in Phase 3 (W81–W86), approved by Sam on November 28, 2026.
    const RP_CHAT_TEXT = {
      you: `You`,                                       // W81
      simplerTag: `More simply`,                        // W82
      spokenTag: `Spoken`,                              // voice (v2)
      typing: name => `${name} is typing…`,             // W83
      counter: (n, max) => `Message ${n} of ${max}`     // W70 (approved)
    };

    let rpBusy = false;

    function rpStartRoleplay() {
      rpCardExpanded = false;
      rpVoice.spokenDraft = false;
      rpForgetRecordings();
      rpState.conversation = {
        id: rpNewId(),
        messages: [{ role: `character`, text: rpState.scenario.openingLine, opening: true }],
        ended: false,
        completedOn: ``,
        feedback: null
      };
      rpSaveState();
      rpClearStatus();
      rpRender();
      rpEl(`rp-chat`).scrollIntoView({ block: `start` });
      rpEl(`rp-message`).focus();
      rpAutoListen(rpState.scenario.openingLine);
    }

    function rpRestartRoleplay() {
      rpCancelRecording();
      rpStopListening();
      rpState.conversation = null;
      rpStartRoleplay();
    }

    // ---- Drawing the conversation ---------------------------------------------
    // options.listen: add a Listen button to the character's messages (the live conversation only).
    function rpMessageItem(m, options = {}) {
      const li = document.createElement(`li`);
      li.className = `rp-msg ${m.role === `learner` ? `is-learner` : `is-character`}${m.simpler ? ` is-simpler` : ``}`;
      const name = document.createElement(`span`);
      name.className = `rp-msg-name`;
      name.textContent = m.role === `learner` ? RP_CHAT_TEXT.you : rpState.scenario.characterName;
      if (m.simpler) {
        const tag = document.createElement(`span`);
        tag.className = `tag tag-petrol`;
        tag.textContent = RP_CHAT_TEXT.simplerTag;
        name.appendChild(tag);
      }
      if (m.spoken) {
        const tag = document.createElement(`span`);
        tag.className = `tag tag-petrol`;
        tag.textContent = RP_CHAT_TEXT.spokenTag;
        name.appendChild(tag);
      }
      const text = document.createElement(`span`);
      text.className = `rp-msg-text`;
      text.textContent = m.text;
      li.append(name, text);
      if (m.spoken) li.dataset.spoken = `true`; // dictated with Speak
      if (options.listen && m.role === `character`) li.append(rpListenButton(m));
      if (options.listen && m.role === `learner` && rpHasRecording(m)) li.append(rpOwnRecordingButton(m));
      return li;
    }

    function rpRenderChat() {
      const conv = rpState.conversation;
      const chat = rpEl(`rp-chat`);
      chat.hidden = !conv;
      if (!conv) return;

      rpEl(`rp-transcript`).replaceChildren(...conv.messages.map(m => rpMessageItem(m, { listen: true })));
      const turns = rpLearnerTurns(conv);
      rpEl(`rp-turn-counter`).textContent = RP_CHAT_TEXT.counter(Math.min(turns + 1, RP_LIMITS.maxLearnerTurns), RP_LIMITS.maxLearnerTurns);
      rpEl(`rp-turn-counter`).hidden = conv.ended;

      rpEl(`rp-send-form`).hidden = conv.ended;
      rpEl(`rp-ended`).hidden = !conv.ended;
      rpEl(`rp-get-feedback`).hidden = !conv.ended || !!conv.feedback || rpBusy || rpLearnerTurns(conv) < 1;
      rpEl(`rp-get-feedback`).disabled = rpBusy;
      rpEl(`rp-restart`).disabled = rpBusy;
      rpEl(`rp-typing`).hidden = !rpBusy;
      rpEl(`rp-typing`).textContent = RP_CHAT_TEXT.typing(rpState.scenario.characterName);
      const locked = rpBusy || rpVoiceBusy();
      [`rp-send`, `rp-simpler`, `rp-hint`, `rp-end`, `rp-undo`].forEach(id => { rpEl(id).disabled = locked; });
      rpEl(`rp-new-scenario`).disabled = rpBusy || rpVoice.state === `transcribing`;
      // Fix 3: nothing to simplify again until the character says something new.
      const last = conv.messages[conv.messages.length - 1];
      if (last && last.simpler) rpEl(`rp-simpler`).disabled = true;
      rpEl(`rp-undo`).hidden = !rpCanUndo(conv);
      rpRenderVoice();
      rpUpdateMessageCounter();
    }

    function rpUpdateMessageCounter() {
      rpEl(`rp-message-count`).textContent = `${rpEl(`rp-message`).value.length} / ${RP_LIMITS.messageChars}`;
    }

    function rpSetBusy(busy) {
      rpBusy = busy;
      rpRenderChat();
      if (busy) rpEl(`rp-typing`).scrollIntoView({ block: `nearest` });
    }

    function rpHideHints() {
      rpEl(`rp-hints`).hidden = true;
      rpEl(`rp-hint-list`).replaceChildren();
    }

    function rpCommon() {
      return { level: rpState.level, scenario: rpState.scenario, signature: rpState.signature, messages: rpServerMessages(rpState.conversation) };
    }

    // Screen readers hear only the new message, not the whole conversation again.
    function rpAnnounce(text) {
      const el = rpEl(`rp-announce`);
      el.textContent = ``;
      setTimeout(() => { el.textContent = text; }, 50);
    }

    // ---- Send ---------------------------------------------------------------------
    async function rpSend(event) {
      if (event) event.preventDefault();
      const conv = rpState.conversation;
      if (!conv || conv.ended || rpBusy) return;
      const input = rpEl(`rp-message`);
      const text = input.value.trim();
      if (!text) { input.focus(); return; }
      if (rpLearnerTurns(conv) >= RP_LIMITS.maxLearnerTurns) {
        rpShowStatus(RP_MESSAGES.turn_limit, `error`);
        return;
      }
      rpClearStatus();
      rpHideHints();
      rpStopListening();
      const spoken = rpVoice.spokenDraft;
      const sent = spoken ? { role: `learner`, text, spoken: true } : { role: `learner`, text };
      conv.messages.push(sent);
      const recordings = rpTakeDraftRecordings(sent);
      input.value = ``;
      rpVoice.spokenDraft = false;
      rpSaveState();
      rpSetBusy(true);
      try {
        const data = await rpCall(`reply`, rpCommon());
        const reply = typeof data.text === `string` ? data.text.trim() : ``;
        if (!reply) throw new RpApiError(`other`, RP_MESSAGES.other);
        conv.messages.push({ role: `character`, text: reply.slice(0, RP_LIMITS.characterChars) });
        rpAnnounce(`${rpState.scenario.characterName}: ${reply}`);
        if (data.ended === true) conv.ended = true;
        rpSaveState();
        rpAutoListen(reply.slice(0, RP_LIMITS.characterChars));
      } catch (err) {
        // Take the message back so nothing is lost: it returns to the box, ready to send again.
        conv.messages.pop();
        input.value = text;
        rpVoice.spokenDraft = spoken;
        rpVoice.draftRecordings = recordings;
        rpSaveState();
        rpHandleError(err);
      } finally {
        rpSetBusy(false);
        if (!conv.ended && rpState.accessCode) input.focus();
      }
      // The character closed the conversation: the feedback report follows straight away.
      if (conv.ended && !conv.feedback && rpState.accessCode) rpRequestFeedback();
    }

    // ---- Say That More Simply (R4) ------------------------------------------------
    async function rpSimpler() {
      const conv = rpState.conversation;
      if (!conv || conv.ended || rpBusy) return;
      rpClearStatus();
      rpSetBusy(true);
      try {
        const data = await rpCall(`rephrase`, rpCommon());
        const text = typeof data.text === `string` ? data.text.trim() : ``;
        if (!text) throw new RpApiError(`other`, RP_MESSAGES.other);
        conv.messages.push({ role: `character`, text: text.slice(0, RP_LIMITS.characterChars), simpler: true });
        rpAnnounce(`${rpState.scenario.characterName}: ${text}`);
        rpSaveState();
        rpAutoListen(text.slice(0, RP_LIMITS.characterChars));
      } catch (err) {
        rpHandleError(err);
      } finally {
        rpSetBusy(false);
      }
      // Fix 3: bring the simpler version into view, so it's clear something happened.
      const added = rpEl(`rp-transcript`).lastElementChild;
      if (added && added.classList.contains(`is-simpler`)) added.scrollIntoView({ block: `nearest` });
    }

    // ---- Give Me a Hint (R5) --------------------------------------------------------
    async function rpHint() {
      const conv = rpState.conversation;
      if (!conv || conv.ended || rpBusy) return;
      rpClearStatus();
      rpSetBusy(true);
      try {
        const data = await rpCall(`hint`, rpCommon());
        const starters = (Array.isArray(data.starters) ? data.starters : [])
          .filter(s => typeof s === `string` && s.trim()).slice(0, 3);
        if (!starters.length) throw new RpApiError(`other`, RP_MESSAGES.other);
        rpEl(`rp-hint-list`).replaceChildren(...starters.map(starter => {
          const btn = document.createElement(`button`);
          btn.type = `button`;
          btn.textContent = starter.trim();
          btn.addEventListener(`click`, () => rpUseStarter(starter));
          return btn;
        }));
        rpEl(`rp-hints`).hidden = false;
      } catch (err) {
        rpHandleError(err);
      } finally {
        rpSetBusy(false);
      }
    }

    // Puts a sentence starter in the message box, without the "…", so the learner finishes it.
    function rpUseStarter(starter) {
      const input = rpEl(`rp-message`);
      const start = starter.trim().replace(/(…|\.\.\.)\s*$/, ``).trimEnd();
      const combined = input.value.trim() ? `${input.value.trimEnd()} ${start} ` : `${start} `;
      input.value = combined.slice(0, RP_LIMITS.messageChars); // a starter never pushes the message past the limit
      rpUpdateMessageCounter();
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }

    // ---- End and Get Feedback ---------------------------------------------------------
    function rpEndRoleplay() {
      const conv = rpState.conversation;
      if (!conv || rpBusy) return;
      if (rpLearnerTurns(conv) < 1) {
        rpShowStatus(RP_FEEDBACK_TEXT.needMessage, `error`);
        rpEl(`rp-message`).focus();
        return;
      }
      conv.ended = true;
      rpSaveState();
      rpHideHints();
      rpClearStatus();
      rpRequestFeedback();
    }

    // Enter sends; Shift+Enter makes a new line.
    function rpMessageKeys(event) {
      if (event.key === `Enter` && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        rpSend();
      }
    }

    function rpInitChat() {
      rpInitVoice();
      rpEl(`rp-start`).addEventListener(`click`, rpStartRoleplay);
      rpEl(`rp-send-form`).addEventListener(`submit`, rpSend);
      rpEl(`rp-message`).addEventListener(`keydown`, rpMessageKeys);
      rpEl(`rp-message`).addEventListener(`input`, rpUpdateMessageCounter);
      rpEl(`rp-simpler`).addEventListener(`click`, rpSimpler);
      rpEl(`rp-hint`).addEventListener(`click`, rpHint);
      rpEl(`rp-end`).addEventListener(`click`, rpEndRoleplay);
      rpEl(`rp-restart`).addEventListener(`click`, () => rpGuardDiscard(rpEl(`rp-restart`), `rp-discard-note-chat`, rpRestartRoleplay));
      rpEl(`rp-get-feedback`).addEventListener(`click`, rpRequestFeedback);
    }
