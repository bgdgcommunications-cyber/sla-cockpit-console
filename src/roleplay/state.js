    // =========================================================================
    // ROLEPLAY PRACTICE: state, browser storage and learner links
    // State is kept in this browser only (W72). Learner links carry the
    // scenario after "#", which browsers never send to the server.
    // =========================================================================
    const RP_STORAGE_KEY = `roleplay-practice:state`;
    const RP_LEVELS = [`B1`, `B2`, `C1`];
    const RP_LIMITS = { briefChars: 1200, fieldChars: 400, listItems: 6, listItemChars: 160,
      messageChars: 800, characterChars: 1500, maxLearnerTurns: 12 }; // same as the server
    const RP_TEXT_FIELDS = [`title`, `setting`, `characterName`, `characterRole`, `characterStyle`, `learnerRole`, `goal`, `openingLine`];

    const rpState = {
      accessCode: ``,
      noticeAccepted: false,
      level: `B2`,
      scenario: null,          // the current scenario card
      scenarioSource: ``,      // `trainer`, `learner`, `library` or `link`
      signature: ``,           // the server's signature for this scenario and level (none for ready-made ones)
      // The roleplay in progress: { id, messages: [{ role, text, opening?, simpler?, spoken? }], ended,
      // completedOn, feedback }. messages[0] is the character's opening line.
      conversation: null,
      trainerMode: false,      // ?mode=trainer
      autoRead: true,          // "Read replies aloud" (on by default, approved by Sam on November 29, 2026)
      trainerCode: false       // unlocked with the trainer code (Q28: only then is the trainer note shown)
    };

    function rpLoadState() {
      try {
        const saved = JSON.parse(localStorage.getItem(RP_STORAGE_KEY) || `null`);
        if (!saved || typeof saved !== `object`) return;
        if (typeof saved.accessCode === `string`) rpState.accessCode = saved.accessCode;
        rpState.noticeAccepted = saved.noticeAccepted === true;
        rpState.trainerCode = saved.trainerCode === true;
        rpState.autoRead = saved.autoRead !== false;
        if (RP_LEVELS.includes(saved.level)) rpState.level = saved.level;
        const card = rpCleanScenario(saved.scenario);
        if (card) {
          rpState.scenario = card;
          rpState.scenarioSource = typeof saved.scenarioSource === `string` ? saved.scenarioSource : ``;
          rpState.signature = rpCleanSignature(saved.signature);
          rpState.conversation = rpCleanConversation(saved.conversation);
        }
      } catch (err) {
        // Storage can be blocked (private browsing, strict settings): the app still works, it just won't remember.
      }
    }

    function rpSaveState() {
      try {
        localStorage.setItem(RP_STORAGE_KEY, JSON.stringify({
          accessCode: rpState.accessCode,
          noticeAccepted: rpState.noticeAccepted,
          trainerCode: rpState.trainerCode,
          autoRead: rpState.autoRead,
          level: rpState.level,
          scenario: rpState.scenario,
          scenarioSource: rpState.scenarioSource,
          signature: rpState.signature,
          conversation: rpState.conversation
        }));
      } catch (err) { /* see rpLoadState */ }
    }

    // Returns a clean copy of a scenario card, or null if it isn't valid.
    function rpCleanScenario(card) {
      if (!card || typeof card !== `object` || Array.isArray(card)) return null;
      const clean = {};
      for (const field of RP_TEXT_FIELDS) {
        const value = typeof card[field] === `string` ? card[field].trim() : ``;
        if (value.length > RP_LIMITS.fieldChars) return null;
        if (!value && field !== `characterStyle`) return null;
        clean[field] = value;
      }
      for (const field of [`usefulPhrases`, `successSignals`]) {
        const list = Array.isArray(card[field]) ? card[field] : [];
        if (list.length > RP_LIMITS.listItems) return null;
        const items = list.map(item => (typeof item === `string` ? item.trim() : ``)).filter(Boolean);
        if (items.some(item => item.length > RP_LIMITS.listItemChars)) return null;
        clean[field] = items;
      }
      // Listen (voice, v2): which voice reads the character's messages. Kept only if valid.
      if (card.characterVoice === `female` || card.characterVoice === `male`) clean.characterVoice = card.characterVoice;
      return clean;
    }

    // A saved conversation, checked before use; null if it isn't valid.
    function rpCleanConversation(conv) {
      if (!conv || typeof conv !== `object` || !Array.isArray(conv.messages) || !conv.messages.length) return null;
      const messages = [];
      for (const m of conv.messages.slice(0, RP_LIMITS.maxLearnerTurns * 4 + 4)) {
        if (!m || (m.role !== `learner` && m.role !== `character`) || typeof m.text !== `string` || !m.text.trim()) return null;
        const max = m.role === `learner` ? RP_LIMITS.messageChars : RP_LIMITS.characterChars;
        const clean = { role: m.role, text: m.text.trim().slice(0, max) };
        if (m.opening === true) clean.opening = true;
        if (m.simpler === true) clean.simpler = true;
        if (m.spoken === true && m.role === `learner`) clean.spoken = true; // dictated with Speak (voice, v2)
        messages.push(clean);
      }
      const id = typeof conv.id === `string` && /^[a-z0-9-]{6,40}$/.test(conv.id) ? conv.id : rpNewId();
      const completedOn = typeof conv.completedOn === `string` && /^\d{4}-\d{2}-\d{2}$/.test(conv.completedOn) ? conv.completedOn : ``;
      return { id, messages, ended: conv.ended === true, completedOn, feedback: rpCleanFeedback(conv.feedback), downloaded: conv.downloaded === true };
    }

    function rpNewId() {
      return `rp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    }

    // Today's date in the learner's own time zone, as YYYY-MM-DD.
    function rpTodayIso() {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, `0`)}-${String(d.getDate()).padStart(2, `0`)}`;
    }

    // The feedback report (R6), checked before use; null if missing or not valid.
    function rpCleanFeedback(f) {
      if (!f || typeof f !== `object` || Array.isArray(f)) return null;
      const str = (v, max) => (typeof v === `string` ? v.trim().slice(0, max) : ``);
      const list = (v, n, max) => (Array.isArray(v) ? v : []).map(x => str(x, max)).filter(Boolean).slice(0, n);
      const clean = {
        summary: str(f.summary, 600),
        strengths: list(f.strengths, 3, 400),
        canDo: (Array.isArray(f.canDo) ? f.canDo : [])
          .map(c => ({ scale: str(c && c.scale, 120), statement: str(c && c.statement, 400) }))
          .filter(c => c.scale && c.statement).slice(0, 3),
        priorities: (Array.isArray(f.priorities) ? f.priorities : [])
          .map(p => ({ learnerSaid: str(p && p.learnerSaid, 400), betterVersion: str(p && p.betterVersion, 400), why: str(p && p.why, 300) }))
          .filter(p => p.learnerSaid && p.betterVersion).slice(0, 3),
        nextStep: str(f.nextStep, 400),
        trainerNote: str(f.trainerNote, 800)
      };
      return clean.summary ? clean : null;
    }

    // The conversation as the server expects it: without the opening line (the server
    // adds it from the scenario) and without "more simply" versions, so the character's
    // own messages and the learner's alternate.
    function rpServerMessages(conv) {
      return conv.messages.filter(m => !m.opening && !m.simpler)
        .map(m => (m.spoken ? { role: m.role, text: m.text, spoken: true } : { role: m.role, text: m.text }));
    }

    function rpLearnerTurns(conv) {
      return conv ? conv.messages.filter(m => m.role === `learner`).length : 0;
    }

    function rpCleanSignature(sig) {
      return typeof sig === `string` && /^[A-Za-z0-9_-]{20,100}$/.test(sig) ? sig : ``;
    }

    // ---- Learner links: #s=<scenario, level and signature, as base64url JSON> ----------
    function rpToBase64Url(text) {
      const bytes = new TextEncoder().encode(text);
      let binary = ``;
      bytes.forEach(b => { binary += String.fromCharCode(b); });
      return btoa(binary).replace(/\+/g, `-`).replace(/\//g, `_`).replace(/=+$/, ``);
    }

    function rpFromBase64Url(code) {
      const base64 = code.replace(/-/g, `+`).replace(/_/g, `/`);
      const binary = atob(base64 + `===`.slice((base64.length + 3) % 4));
      const bytes = Uint8Array.from(binary, ch => ch.charCodeAt(0));
      return new TextDecoder().decode(bytes);
    }

    function rpBuildLearnerLink(scenario, level, signature) {
      const payload = rpToBase64Url(JSON.stringify({ v: 2, level, scenario, sig: signature || `` }));
      return `${location.origin}${location.pathname}#s=${payload}`;
    }

    // Reads the part of the address after "#".
    // Returns { level, scenario, signature, badLink }.
    function rpReadLink(hash) {
      const result = { level: null, scenario: null, signature: ``, badLink: false };
      const params = new URLSearchParams(String(hash || ``).replace(/^#/, ``));
      const level = params.get(`level`);
      if (RP_LEVELS.includes(level)) result.level = level;
      const code = params.get(`s`);
      if (code) {
        try {
          const data = JSON.parse(rpFromBase64Url(code));
          const card = data && (data.v === 1 || data.v === 2) ? rpCleanScenario(data.scenario) : null;
          if (card && RP_LEVELS.includes(data.level)) {
            result.scenario = card;
            result.level = data.level;
            result.signature = rpCleanSignature(data.sig);
          } else {
            result.badLink = true;
          }
        } catch (err) {
          result.badLink = true;
        }
      }
      return result;
    }
