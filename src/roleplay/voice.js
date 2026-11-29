    // =========================================================================
    // ROLEPLAY PRACTICE: voice (v2), approved by Sam on November 29, 2026
    // Speak: the learner records an answer (up to 60 seconds). Gemini writes it
    // down word for word, mistakes included; the words go into the message box,
    // where the learner checks them and clicks Send. Typing still works as before.
    // Listen: a character's message is read aloud by a Gemini voice.
    // Recordings and audio are never saved: not in this browser, not on the server.
    // =========================================================================
    const RP_VOICE_TEXT = {
      speak: `Speak`,
      stop: `Stop Recording`,
      writing: `Writing down…`,
      recording: `Recording. Speak your answer, then click Stop Recording.`,
      timeLeft: s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, `0`)} left`,
      transcribing: `Writing down what you said…`,
      check: `Check what was written, change anything you need, then click Send.`,
      noSpeech: `We couldn't hear any words. Please try again, a little closer to the microphone.`,
      tooLong: `That recording was too long. Please keep each answer under a minute.`,
      micDenied: `Roleplay Practice can't use your microphone. Please allow microphone access in your browser, or type your answer.`,
      noMic: `No microphone was found. Please connect one, or type your answer.`,
      micOther: `The microphone couldn't start. Please try again, or type your answer.`,
      listen: `Listen`,
      loading: `Loading…`,
      stopListening: `Stop`,
      listenLabel: name => `Listen to ${name}'s message`,
      listenError: `Listening isn't available right now. Please try again in a moment.`,
      autoLabel: `Read replies aloud`,
      undone: `Your last message is back in the box. Change it and send it again.`
    };
    const RP_MAX_RECORDING_SECONDS = 60;
    // An empty WAV file, played on the click itself so phone browsers allow the real audio afterwards.
    const RP_SILENT_WAV = `data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=`;

    const rpVoice = {
      state: `idle`,         // `idle`, `recording` or `transcribing`
      recorder: null,
      stream: null,
      chunks: [],
      timer: null,
      secondsLeft: RP_MAX_RECORDING_SECONDS,
      spokenDraft: false,    // the text in the message box came from Speak
      cancelled: false,      // the recording was abandoned (New Scenario, Start Again, Log Out)
      audioEl: null,
      playingText: ``,
      loadingText: ``,
      autoRead: false,       // "Read replies aloud" is switched on: each new reply plays by itself
      cache: new Map()       // message text → audio address, for this page visit only
    };

    function rpVoiceSupported() {
      return !!(navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === `function` && typeof MediaRecorder !== `undefined`);
    }

    function rpVoiceBusy() {
      return rpVoice.state !== `idle`;
    }

    function rpRecordingType() {
      if (typeof MediaRecorder === `undefined` || typeof MediaRecorder.isTypeSupported !== `function`) return ``;
      return [`audio/webm;codecs=opus`, `audio/webm`, `audio/ogg;codecs=opus`, `audio/mp4`].find(t => MediaRecorder.isTypeSupported(t)) || ``;
    }

    // ---- Speak --------------------------------------------------------------------
    function rpRenderVoice() {
      const btn = rpEl(`rp-speak`);
      const status = rpEl(`rp-voice-status`);
      btn.hidden = !rpVoiceSupported();
      const recording = rpVoice.state === `recording`;
      btn.classList.toggle(`is-recording`, recording);
      btn.setAttribute(`aria-pressed`, String(recording));
      btn.querySelector(`.rp-btn-label`).textContent = recording ? RP_VOICE_TEXT.stop
        : rpVoice.state === `transcribing` ? RP_VOICE_TEXT.writing : RP_VOICE_TEXT.speak;
      btn.disabled = rpVoice.state === `transcribing` || (!recording && rpBusy);
      rpEl(`rp-voice-timer`).textContent = recording ? RP_VOICE_TEXT.timeLeft(rpVoice.secondsLeft) : ``;
      status.hidden = rpVoice.state === `idle`;
    }

    function rpSetVoiceState(state, message = ``) {
      rpVoice.state = state;
      rpEl(`rp-voice-message`).textContent = message;
      rpRenderChat(); // updates the other buttons too
    }

    async function rpToggleSpeak() {
      if (rpVoice.state === `recording`) { rpStopRecording(); return; }
      const conv = rpState.conversation;
      if (!conv || conv.ended || rpBusy || rpVoiceBusy()) return;
      if (rpLearnerTurns(conv) >= RP_LIMITS.maxLearnerTurns) {
        rpShowStatus(RP_MESSAGES.turn_limit, `error`);
        return;
      }
      rpClearStatus();
      rpStopListening();
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err) {
        const name = err && err.name;
        rpShowStatus(name === `NotAllowedError` || name === `SecurityError` ? RP_VOICE_TEXT.micDenied
          : name === `NotFoundError` ? RP_VOICE_TEXT.noMic : RP_VOICE_TEXT.micOther, `error`);
        return;
      }
      const type = rpRecordingType();
      let recorder;
      try {
        recorder = new MediaRecorder(stream, type ? { mimeType: type, audioBitsPerSecond: 32000 } : undefined);
      } catch (err) {
        try { recorder = new MediaRecorder(stream); } catch (err2) {
          stream.getTracks().forEach(t => t.stop());
          rpShowStatus(RP_VOICE_TEXT.micOther, `error`);
          return;
        }
      }
      rpVoice.stream = stream;
      rpVoice.recorder = recorder;
      rpVoice.cancelled = false;
      rpVoice.chunks = [];
      rpVoice.secondsLeft = RP_MAX_RECORDING_SECONDS;
      recorder.addEventListener(`dataavailable`, e => { if (e.data && e.data.size) rpVoice.chunks.push(e.data); });
      recorder.addEventListener(`stop`, () => rpFinishRecording(recorder.mimeType || type));
      recorder.start();
      rpVoice.timer = setInterval(() => {
        rpVoice.secondsLeft -= 1;
        if (rpVoice.secondsLeft <= 0) rpStopRecording();
        else rpRenderVoice();
      }, 1000);
      rpSetVoiceState(`recording`, RP_VOICE_TEXT.recording);
      rpEl(`rp-speak`).focus();
    }

    function rpStopRecording() {
      clearInterval(rpVoice.timer);
      rpVoice.timer = null;
      if (rpVoice.recorder && rpVoice.recorder.state !== `inactive`) rpVoice.recorder.stop();
    }

    function rpReleaseMicrophone() {
      if (rpVoice.stream) rpVoice.stream.getTracks().forEach(t => t.stop());
      rpVoice.stream = null;
      rpVoice.recorder = null;
    }

    function rpBlobToBase64(blob) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(`,`)[1] || ``);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      });
    }

    async function rpFinishRecording(type) {
      rpReleaseMicrophone();
      const blob = new Blob(rpVoice.chunks, { type: type || `audio/webm` });
      rpVoice.chunks = [];
      if (rpVoice.cancelled) { rpVoice.cancelled = false; return; }
      // The roleplay may have been closed or reset while recording (New Scenario, Log Out).
      const conv = rpState.conversation;
      if (!conv || conv.ended || !rpState.accessCode) { rpSetVoiceState(`idle`); return; }
      if (blob.size < 500) {
        rpSetVoiceState(`idle`);
        rpShowStatus(RP_VOICE_TEXT.noSpeech, `error`);
        return;
      }
      rpSetVoiceState(`transcribing`, RP_VOICE_TEXT.transcribing);
      try {
        const data = await rpCall(`transcribe`, {
          level: rpState.level, scenario: rpState.scenario, signature: rpState.signature,
          audio: { mimeType: blob.type, data: await rpBlobToBase64(blob) }
        });
        const text = typeof data.text === `string` ? data.text.trim() : ``;
        if (!text) throw new RpApiError(`no_speech`, RP_VOICE_TEXT.noSpeech);
        if (rpState.conversation !== conv) return; // a different roleplay is open now
        const input = rpEl(`rp-message`);
        const combined = input.value.trim() ? `${input.value.trimEnd()} ${text}` : text;
        input.value = combined.slice(0, RP_LIMITS.messageChars);
        rpVoice.spokenDraft = true;
        rpUpdateMessageCounter();
        rpShowStatus(RP_VOICE_TEXT.check);
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      } catch (err) {
        if (err && err.code === `no_speech`) rpShowStatus(RP_VOICE_TEXT.noSpeech, `error`);
        else if (err && err.code === `audio_too_long`) rpShowStatus(RP_VOICE_TEXT.tooLong, `error`);
        else rpHandleError(err);
      } finally {
        rpSetVoiceState(`idle`);
      }
    }

    // Leaves the recording without sending it (New Scenario, Start Again, Log Out).
    function rpCancelRecording() {
      if (rpVoice.state !== `recording`) return;
      clearInterval(rpVoice.timer);
      rpVoice.timer = null;
      const recorder = rpVoice.recorder;
      rpVoice.cancelled = true;
      rpVoice.chunks = [];
      if (recorder) {
        try { recorder.stop(); } catch (err) { /* already stopped */ }
      }
      rpReleaseMicrophone();
      rpVoice.state = `idle`;
      rpEl(`rp-voice-message`).textContent = ``;
    }

    // ---- Listen -------------------------------------------------------------------
    function rpListenButton(m) {
      const btn = document.createElement(`button`);
      btn.type = `button`;
      btn.className = `rp-text-btn rp-listen`;
      btn.dataset.text = m.text;
      btn.setAttribute(`aria-label`, RP_VOICE_TEXT.listenLabel(rpState.scenario.characterName));
      btn.addEventListener(`click`, () => rpListen(m.text));
      rpLabelListenButton(btn);
      return btn;
    }

    function rpLabelListenButton(btn) {
      const text = btn.dataset.text;
      const loading = rpVoice.loadingText === text;
      const playing = rpVoice.playingText === text;
      btn.textContent = loading ? RP_VOICE_TEXT.loading : playing ? RP_VOICE_TEXT.stopListening : RP_VOICE_TEXT.listen;
      btn.disabled = loading || rpVoice.state === `recording`;
      btn.setAttribute(`aria-pressed`, String(playing));
    }

    function rpRefreshListenButtons() {
      document.querySelectorAll(`#rp-transcript .rp-listen`).forEach(rpLabelListenButton);
    }

    function rpStopListening() {
      if (rpVoice.audioEl) rpVoice.audioEl.pause();
      rpVoice.playingText = ``;
      rpRefreshListenButtons();
    }

    function rpAudioUrl(audio) {
      const binary = atob(audio.data);
      const bytes = Uint8Array.from(binary, ch => ch.charCodeAt(0));
      return URL.createObjectURL(new Blob([bytes], { type: audio.mimeType }));
    }

    function rpAudioElement() {
      if (!rpVoice.audioEl) {
        rpVoice.audioEl = new Audio();
        rpVoice.audioEl.addEventListener(`ended`, () => { rpVoice.playingText = ``; rpRefreshListenButtons(); });
      }
      return rpVoice.audioEl;
    }

    // Called after each new character message: plays it when "Read replies aloud" is on.
    function rpAutoListen(text) {
      if (rpVoice.autoRead && rpState.accessCode && text) rpListen(text, true);
    }

    async function rpListen(text, auto = false) {
      if (rpVoice.loadingText || rpVoice.state === `recording`) return;
      if (!auto && rpVoice.playingText === text) { rpStopListening(); return; }
      rpStopListening();
      rpClearStatus();
      const el = rpAudioElement();
      // Started inside the click, so phone browsers allow playing the real audio afterwards.
      el.src = RP_SILENT_WAV;
      el.play().catch(() => {});

      const voice = rpState.scenario.characterVoice || `female`;
      const key = `${rpState.level}|${voice}|${text}`;
      let url = rpVoice.cache.get(key);
      if (!url) {
        rpVoice.loadingText = text;
        rpRefreshListenButtons();
        try {
          const data = await rpCall(`speak`, { level: rpState.level, scenario: rpState.scenario, signature: rpState.signature, text, voice });
          if (!data.audio || typeof data.audio.data !== `string` || !/^audio\//.test(String(data.audio.mimeType))) {
            throw new RpApiError(`other`, RP_VOICE_TEXT.listenError);
          }
          url = rpAudioUrl(data.audio);
          rpVoice.cache.set(key, url);
        } catch (err) {
          if (err && [`access_code`, `busy`, `daily_limit`, `offline`, `unsigned`].includes(err.code)) rpHandleError(err);
          else rpShowStatus(RP_VOICE_TEXT.listenError, `error`);
          return;
        } finally {
          rpVoice.loadingText = ``;
          rpRefreshListenButtons();
        }
      }
      el.pause();
      el.src = url;
      rpVoice.playingText = text;
      rpRefreshListenButtons();
      try {
        await el.play();
      } catch (err) {
        rpVoice.playingText = ``;
        rpRefreshListenButtons();
        // If the browser blocks automatic playback, the Listen button is still there; no error needed.
        if (!auto) rpShowStatus(RP_VOICE_TEXT.listenError, `error`);
      }
    }

    // ---- Undo My Last Message (fix 2) ----------------------------------------------
    function rpCanUndo(conv) {
      return !!conv && !conv.ended && !conv.feedback && rpLearnerTurns(conv) > 0;
    }

    // Removes the learner's last message and everything after it (the character's reply,
    // any simpler version), and puts the message back in the box to change and resend.
    function rpUndoLastMessage() {
      const conv = rpState.conversation;
      if (!rpCanUndo(conv) || rpBusy || rpVoiceBusy()) return;
      let index = conv.messages.length - 1;
      while (index > 0 && conv.messages[index].role !== `learner`) index -= 1;
      if (index <= 0) return;
      const last = conv.messages[index];
      conv.messages = conv.messages.slice(0, index);
      const input = rpEl(`rp-message`);
      const draft = input.value.trim();
      input.value = (draft ? `${last.text} ${draft}` : last.text).slice(0, RP_LIMITS.messageChars);
      rpVoice.spokenDraft = last.spoken === true;
      rpHideHints();
      rpStopListening();
      rpSaveState();
      rpRenderChat();
      rpShowStatus(RP_VOICE_TEXT.undone);
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }

    function rpInitVoice() {
      rpEl(`rp-speak`).addEventListener(`click`, rpToggleSpeak);
      rpEl(`rp-undo`).addEventListener(`click`, rpUndoLastMessage);
      rpEl(`rp-autoread`).addEventListener(`change`, e => {
        rpVoice.autoRead = e.target.checked;
        if (rpVoice.autoRead) {
          // Started inside the click, so phone browsers allow the replies to play by themselves afterwards.
          const el = rpAudioElement();
          el.src = RP_SILENT_WAV;
          el.play().catch(() => {});
          // Read out the last character message right away, so the learner hears that it works.
          const conv = rpState.conversation;
          const last = conv && !conv.ended ? [...conv.messages].reverse().find(m => m.role === `character`) : null;
          if (last) rpAutoListen(last.text);
        } else {
          rpStopListening();
        }
      });
      // Clearing the box by hand means the next message is typed, not spoken.
      rpEl(`rp-message`).addEventListener(`input`, () => { if (!rpEl(`rp-message`).value.trim()) rpVoice.spokenDraft = false; });
    }
