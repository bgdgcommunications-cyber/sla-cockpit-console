    // =========================================================================
    // SPEECH-TO-TEXT SELF-CHECK (B2, optional, off by default)
    // Chrome and Edge only (hidden elsewhere). The browser sends the spoken audio
    // to its online speech service (Google for Chrome, Microsoft for Edge), so a
    // notice is shown before first use. US English (Q13). The result is a guide,
    // not a score: missing words are highlighted in the target, extra words in
    // what was heard. Switch at the top of module 03 (Q12). Wording W54–W58.
    // =========================================================================
    const SPEECH_LANG = `en-US`;

    function isChromeOrEdge() {
      const brands = navigator.userAgentData && navigator.userAgentData.brands;
      if (Array.isArray(brands) && brands.length) return brands.some(b => /Google Chrome|Microsoft Edge/.test(b.brand));
      const ua = navigator.userAgent || ``;
      return /Chrome\/|Edg\//.test(ua) && !/OPR\/|SamsungBrowser|YaBrowser|Vivaldi/.test(ua);
    }

    function speechCheckSupported() {
      return !!(window.SpeechRecognition || window.webkitSpeechRecognition) && isChromeOrEdge();
    }

    function speechCheckActive() {
      return speechCheckSupported() && !!(appState.speechCheck && appState.speechCheck.enabled);
    }

    let speechNoticeOpen = false;
    let activeSpeech = null;            // { key, recognition, heard, error }
    const speechResults = new Map();    // key → { heard, target } or { message }

    // -------------------------------------------------------------------------
    // The switch (top of module 03) and the first-use notice
    // -------------------------------------------------------------------------
    function renderSpeechSwitch() {
      const row = document.getElementById(`speech-switch-row`);
      if (!row) return;
      if (!speechCheckSupported()) {
        row.hidden = true;
        row.innerHTML = ``;
        return;
      }
      const on = !!appState.speechCheck.enabled;
      row.hidden = false;
      row.innerHTML = `
        <button type="button" class="btn btn-secondary" id="btn-speech-switch" aria-pressed="${on}" onclick="toggleSpeechCheck()">Speech-to-text self-check: ${on ? `On` : `Off`}</button>
        ${speechNoticeOpen ? `
          <div class="inline-notice is-warning" id="speech-notice" role="status" style="flex-direction:column; align-items:flex-start;">
            <span>Before you turn this on: when you use the speech check, your browser sends your voice to its online speech service (Google for Chrome, Microsoft for Edge) to turn it into text. Nothing else leaves your computer. The result is a guide only, because recognition of accented speech varies.</span>
            <div class="btn-row">
              <button type="button" class="btn btn-primary" id="btn-speech-accept" onclick="acceptSpeechNotice()">Turn On</button>
              <button type="button" class="btn btn-secondary" id="btn-speech-decline" onclick="declineSpeechNotice()">Cancel</button>
            </div>
          </div>
        ` : ``}
      `;
    }

    function rerenderSpeechHosts() {
      renderSpeechSwitch();
      renderIslands();
      renderFsiSection();
    }

    function toggleSpeechCheck() {
      if (appState.speechCheck.enabled) {
        appState.speechCheck.enabled = false;
        stopSpeechCheck();
        rerenderSpeechHosts();
        persistState();
        return;
      }
      if (!appState.speechCheck.noticeAccepted) {
        speechNoticeOpen = true;
        renderSpeechSwitch();
        const accept = document.getElementById(`btn-speech-accept`);
        if (accept) accept.focus();
        return;
      }
      appState.speechCheck.enabled = true;
      rerenderSpeechHosts();
      persistState();
    }

    function acceptSpeechNotice() {
      speechNoticeOpen = false;
      appState.speechCheck.noticeAccepted = true;
      appState.speechCheck.enabled = true;
      rerenderSpeechHosts();
      const btn = document.getElementById(`btn-speech-switch`);
      if (btn) btn.focus();
      persistState();
    }

    function declineSpeechNotice() {
      speechNoticeOpen = false;
      renderSpeechSwitch();
      const btn = document.getElementById(`btn-speech-switch`);
      if (btn) btn.focus();
    }

    // -------------------------------------------------------------------------
    // Comparing what was heard with the target (word by word)
    // -------------------------------------------------------------------------
    function speechWords(text) {
      return String(text || ``).split(/\s+/).filter(Boolean).map(display => ({
        display: display,
        norm: display.toLowerCase().replace(/[’']/g, `'`).replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, ``)
      })).filter(w => w.norm);
    }

    // Longest common subsequence: words in both, in order, count as matched.
    function compareSpeech(targetText, heardText) {
      const t = speechWords(targetText);
      const h = speechWords(heardText);
      const dp = Array.from({ length: t.length + 1 }, () => new Array(h.length + 1).fill(0));
      for (let i = t.length - 1; i >= 0; i--) {
        for (let j = h.length - 1; j >= 0; j--) {
          dp[i][j] = t[i].norm === h[j].norm ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
        }
      }
      const targetMatched = new Array(t.length).fill(false);
      const heardMatched = new Array(h.length).fill(false);
      let i = 0;
      let j = 0;
      while (i < t.length && j < h.length) {
        if (t[i].norm === h[j].norm) {
          targetMatched[i] = true;
          heardMatched[j] = true;
          i++;
          j++;
        } else if (dp[i + 1][j] >= dp[i][j + 1]) {
          i++;
        } else {
          j++;
        }
      }
      return {
        target: t.map((w, k) => ({ text: w.display, missing: !targetMatched[k] })),
        heard: h.map((w, k) => ({ text: w.display, extra: !heardMatched[k] }))
      };
    }

    function speechResultHtml(key, targetText) {
      const result = speechResults.get(key);
      if (!result) return ``;
      if (result.message) return `<div class="inline-notice is-warning" role="status">${escapeHtml(result.message)}</div>`;
      const diff = compareSpeech(targetText, result.heard);
      const words = (list, flag, cls) => list.map(w => w[flag] ? `<span class="${cls}">${escapeHtml(w.text)}</span>` : escapeHtml(w.text)).join(` `);
      return `
        <div class="speech-result" role="status">
          <div><span class="field-label">What the browser heard:</span> <span class="speech-heard">${words(diff.heard, `extra`, `speech-extra`)}</span></div>
          <div style="margin-top:var(--space-xs);"><span class="speech-target">${words(diff.target, `missing`, `speech-missing`)}</span></div>
          <div class="speech-legend">
            <span class="speech-missing">Missing</span>
            <span class="speech-extra">Extra</span>
            <span class="figure-sub">A guide only, not a pronunciation score.</span>
          </div>
        </div>
      `;
    }

    // The block hosts put next to a target sentence or passage.
    function speechCheckHtml(key, targetText) {
      if (!speechCheckActive()) return ``;
      const keyArg = escapeHtml(key).replace(/'/g, `&#39;`);
      const listening = activeSpeech && activeSpeech.key === key;
      const id = `speech-${key.replace(/[^a-z0-9]+/gi, `-`)}`;
      return `
        <div class="speech-check" data-speech-key="${escapeHtml(key)}">
          <div class="btn-row">
            ${listening
              ? `<span class="mono-readout" id="${id}-listening" style="min-width:auto;">Listening… speak now</span>
                 <button type="button" class="btn btn-gold" id="${id}-stop" onclick="stopSpeechCheck()">Stop</button>`
              : `<button type="button" class="btn btn-secondary" id="${id}-start" onclick="startSpeechCheck('${keyArg}')">Check My Speech</button>`}
          </div>
          ${speechResultHtml(key, targetText)}
        </div>
      `;
    }

    // -------------------------------------------------------------------------
    // Listening
    // -------------------------------------------------------------------------
    function startSpeechCheck(key) {
      if (!speechCheckActive()) return;
      stopSpeechCheck();
      const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
      let recognition;
      try {
        recognition = new Ctor();
      } catch (e) {
        speechResults.set(key, { message: `The speech check didn't hear anything. Check your microphone and try again.` });
        rerenderSpeechHosts();
        return;
      }
      recognition.lang = SPEECH_LANG;
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      const session = { key: key, recognition: recognition, heard: [], error: null };
      recognition.onresult = e => {
        for (let k = e.resultIndex; k < e.results.length; k++) {
          if (e.results[k].isFinal) session.heard.push(e.results[k][0].transcript);
        }
      };
      recognition.onerror = e => { session.error = e && e.error; };
      recognition.onend = () => finishSpeechCheck(session);
      activeSpeech = session;
      speechResults.delete(key);
      try {
        recognition.start();
      } catch (e) {
        session.error = `start`;
        finishSpeechCheck(session);
        return;
      }
      rerenderSpeechHosts();
    }

    function stopSpeechCheck() {
      if (!activeSpeech) return;
      try {
        activeSpeech.recognition.stop();
      } catch (e) {
        finishSpeechCheck(activeSpeech);
      }
    }

    function finishSpeechCheck(session) {
      if (session.finished) return;
      session.finished = true;
      if (activeSpeech === session) activeSpeech = null;
      const heard = session.heard.join(` `).trim();
      if (heard) {
        speechResults.set(session.key, { heard: heard });
      } else if (session.error === `network`) {
        speechResults.set(session.key, { message: `The speech check needs an internet connection.` });
      } else if (session.error === `not-allowed` || session.error === `service-not-allowed`) {
        speechResults.set(session.key, { message: `Microphone access was blocked. Allow the microphone for this page in your browser settings, then try again.` });
      } else {
        speechResults.set(session.key, { message: `The speech check didn't hear anything. Check your microphone and try again.` });
      }
      rerenderSpeechHosts();
    }

    // Targets for the drills: the substitution sentence as shown, and the transformation target.
    function substitutionSentence(d, idx) {
      return d.frame
        .replace(`[SLOT A]`, d.slotsA[idx])
        .replace(`[SLOT B]`, d.slotsB[(idx + 1) % d.slotsB.length]);
    }
