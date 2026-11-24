    // =========================================================================
    // VOICE RECORDING (B1)
    // Record · Stop · Play · Delete · Download in three places: each Language
    // Island, the Fluency countdown and the Stage 2 changed task. One recording
    // per place (Q11). Recordings are kept in this browser only (IndexedDB),
    // never in the feedback files. Targets: island 45s, changed task 60s,
    // fluency = its countdown (Q10). Wording approved by Sam (W46–W53).
    // =========================================================================
    const RECORDINGS_DB = APP_EDITION === `learner` ? `sla-cockpit-console-learner-recordings` : `sla-cockpit-console-recordings`;
    const RECORDING_TARGETS = { island: 45, changedTask: 60 };
    const recordingCache = new Map();    // place → { place, blob, mimeType, durationSec, createdOn, fillers }
    const recorderConfigs = new Map();   // place → { targetSec, fileStem, countdownOption }
    const recorderMessages = new Map();  // place → message text
    let recordingsDbPromise = null;
    let activeRecording = null;          // { place, recorder, stream, chunks, startedAt, clockId }
    let activePlayback = null;           // { place, audio, url }
    let deleteArmedPlace = null;
    let deleteArmTimer = null;

    // -------------------------------------------------------------------------
    // Storage (IndexedDB; falls back to this tab only if the browser refuses)
    // -------------------------------------------------------------------------
    function openRecordingsDb() {
      if (recordingsDbPromise) return recordingsDbPromise;
      recordingsDbPromise = new Promise(resolve => {
        if (!window.indexedDB) return resolve(null);
        let req;
        try {
          req = window.indexedDB.open(RECORDINGS_DB, 1);
        } catch (e) {
          return resolve(null);
        }
        req.onupgradeneeded = () => req.result.createObjectStore(`recordings`, { keyPath: `place` });
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
      });
      return recordingsDbPromise;
    }

    async function recordingsStore(mode) {
      const db = await openRecordingsDb();
      if (!db) return null;
      try {
        return db.transaction(`recordings`, mode).objectStore(`recordings`);
      } catch (e) {
        return null;
      }
    }

    function requestDone(req) {
      return new Promise(resolve => {
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      });
    }

    async function loadAllRecordings() {
      const store = await recordingsStore(`readonly`);
      if (!store) return;
      const all = await requestDone(store.getAll());
      (all || []).forEach(entry => { if (entry && entry.place && entry.blob) recordingCache.set(entry.place, entry); });
    }

    async function saveRecordingEntry(entry) {
      const store = await recordingsStore(`readwrite`);
      if (store) await requestDone(store.put(entry));
    }

    async function deleteRecordingEntry(place) {
      const store = await recordingsStore(`readwrite`);
      if (store) await requestDone(store.delete(place));
    }

    // -------------------------------------------------------------------------
    // Rendering: hosts call recorderBlockHtml(place, config) inside their HTML
    // -------------------------------------------------------------------------
    function formatClock(totalSeconds) {
      const s = Math.max(0, Math.round(totalSeconds));
      return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, `0`)}`;
    }

    function recorderDomId(place) {
      return `rec-${place.replace(/[^a-z0-9]+/gi, `-`)}`;
    }

    function lengthLine(durationSec, targetSec) {
      const over = Math.round(durationSec) - targetSec;
      return `Length ${formatClock(durationSec)} · Target ${formatClock(targetSec)}${over > 0 ? ` · ${over} second${over === 1 ? `` : `s`} over` : ``}`;
    }

    function recorderInnerHtml(place) {
      const cfg = recorderConfigs.get(place) || { targetSec: 60 };
      const id = recorderDomId(place);
      const entry = recordingCache.get(place);
      const recording = activeRecording && activeRecording.place === place;
      const playing = activePlayback && activePlayback.place === place;
      const message = recorderMessages.get(place);
      const placeArg = escapeHtml(place).replace(/'/g, `&#39;`);
      let controls;
      if (recording) {
        controls = `
          <button type="button" class="btn btn-gold" id="${id}-stop" onclick="stopRecording()">Stop</button>
          <span class="mono-readout rec-clock" id="${id}-clock" style="min-width:auto;">Recording… ${formatClock((performance.now() - activeRecording.startedAt) / 1000)}</span>
        `;
      } else {
        controls = `
          <button type="button" class="btn btn-secondary" id="${id}-record" onclick="startRecording('${placeArg}')">Record</button>
          ${entry ? `
            <button type="button" class="btn btn-secondary" id="${id}-play" onclick="togglePlayback('${placeArg}')">${playing ? `Stop` : `Play`}</button>
            <button type="button" class="btn btn-secondary" id="${id}-download" onclick="downloadRecording('${placeArg}')">Download</button>
            <button type="button" class="btn btn-secondary" id="${id}-delete" onclick="deleteRecording('${placeArg}')">${deleteArmedPlace === place ? `Confirm Delete` : `Delete`}</button>
          ` : ``}
        `;
      }
      return `
        <div class="btn-row">${controls}</div>
        ${cfg.countdownOption ? `
          <label class="check-row"><input type="checkbox" id="${id}-with-countdown" ${appState.recordWithCountdown ? `checked` : ``} onchange="setRecordWithCountdown(this.checked)"> Start recording with the countdown</label>
        ` : ``}
        ${entry && !recording ? `
          <div class="rec-details">
            <span class="mono-readout" id="${id}-length" style="min-width:auto; text-align:left;">${lengthLine(entry.durationSec, cfg.targetSec)}</span>
            <div class="btn-row">
              <button type="button" class="btn btn-secondary" id="${id}-euh" onclick="tallyFiller('${placeArg}', 'euh')">+ euh</button>
              <button type="button" class="btn btn-secondary" id="${id}-hum" onclick="tallyFiller('${placeArg}', 'hum')">+ hum</button>
              <span class="mono-readout" id="${id}-fillers" style="min-width:auto;">euh: ${entry.fillers.euh} · hum: ${entry.fillers.hum}</span>
              <button type="button" class="btn btn-secondary" id="${id}-reset-count" onclick="resetFillers('${placeArg}')">Reset Count</button>
            </div>
            <span class="figure-sub">Recordings stay in this browser only. Use Download to send one to your trainer.</span>
          </div>
        ` : ``}
        ${message ? `<div class="inline-notice is-warning" id="${id}-msg" role="status">${escapeHtml(message)}</div>` : ``}
      `;
    }

    function recorderBlockHtml(place, config) {
      recorderConfigs.set(place, config);
      return `<div class="recorder" data-recorder="${escapeHtml(place)}" role="group" aria-label="Voice recording">${recorderInnerHtml(place)}</div>`;
    }

    function refreshRecorder(place) {
      document.querySelectorAll(`.recorder[data-recorder]`).forEach(el => {
        if (el.getAttribute(`data-recorder`) === place) el.innerHTML = recorderInnerHtml(place);
      });
    }

    function setRecorderMessage(place, text) {
      if (text) recorderMessages.set(place, text);
      else recorderMessages.delete(place);
      refreshRecorder(place);
    }

    // -------------------------------------------------------------------------
    // Recording
    // -------------------------------------------------------------------------
    function pickRecordingMimeType() {
      if (typeof MediaRecorder === `undefined` || typeof MediaRecorder.isTypeSupported !== `function`) return ``;
      return [`audio/webm;codecs=opus`, `audio/webm`, `audio/mp4`, `audio/ogg;codecs=opus`].find(t => MediaRecorder.isTypeSupported(t)) || ``;
    }

    async function startRecording(place) {
      if (activeRecording) stopRecording();
      stopPlayback();
      setRecorderMessage(place, ``);
      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== `function` || typeof MediaRecorder === `undefined`) {
        setRecorderMessage(place, `Recording isn't available here. Open the console in Chrome, Edge, Firefox or Safari, from a hosted page or a downloaded file.`);
        return false;
      }
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (e) {
        const blocked = e && (e.name === `NotAllowedError` || e.name === `SecurityError` || e.name === `PermissionDeniedError`);
        setRecorderMessage(place, blocked
          ? `Microphone access was blocked. Allow the microphone for this page in your browser settings, then try again.`
          : `Recording isn't available here. Open the console in Chrome, Edge, Firefox or Safari, from a hosted page or a downloaded file.`);
        return false;
      }
      const mimeType = pickRecordingMimeType();
      let recorder;
      try {
        recorder = new MediaRecorder(stream, mimeType ? { mimeType: mimeType } : undefined);
      } catch (e) {
        stream.getTracks().forEach(t => t.stop());
        setRecorderMessage(place, `Recording isn't available here. Open the console in Chrome, Edge, Firefox or Safari, from a hosted page or a downloaded file.`);
        return false;
      }
      const session = { place: place, recorder: recorder, stream: stream, chunks: [], startedAt: performance.now(), clockId: null };
      recorder.ondataavailable = e => { if (e.data && e.data.size) session.chunks.push(e.data); };
      recorder.onstop = () => finishRecording(session);
      recorder.start();
      activeRecording = session;
      session.clockId = setInterval(() => {
        const clock = document.getElementById(`${recorderDomId(place)}-clock`);
        if (clock) clock.textContent = `Recording… ${formatClock((performance.now() - session.startedAt) / 1000)}`;
      }, 250);
      refreshRecorder(place);
      return true;
    }

    function stopRecording() {
      if (!activeRecording) return;
      const session = activeRecording;
      session.durationSec = (performance.now() - session.startedAt) / 1000;
      clearInterval(session.clockId);
      try {
        if (session.recorder.state !== `inactive`) session.recorder.stop();
      } catch (e) {
        finishRecording(session);
      }
      session.stream.getTracks().forEach(t => t.stop());
    }

    async function finishRecording(session) {
      if (session.finished) return;
      session.finished = true;
      if (activeRecording === session) activeRecording = null;
      const type = (session.recorder && session.recorder.mimeType) || pickRecordingMimeType() || `audio/webm`;
      const blob = new Blob(session.chunks, { type: type });
      if (blob.size > 0) {
        const entry = {
          place: session.place,
          blob: blob,
          mimeType: type,
          durationSec: Math.round((session.durationSec || 0) * 10) / 10,
          createdOn: todayIso(),
          fillers: { euh: 0, hum: 0 }
        };
        recordingCache.set(session.place, entry); // one recording per place: the new take replaces the old (Q11)
        await saveRecordingEntry(entry);
      }
      refreshRecorder(session.place);
    }

    // -------------------------------------------------------------------------
    // Play, download, delete, filler tally
    // -------------------------------------------------------------------------
    function stopPlayback() {
      if (!activePlayback) return;
      const p = activePlayback;
      activePlayback = null;
      p.audio.pause();
      URL.revokeObjectURL(p.url);
      refreshRecorder(p.place);
    }

    function togglePlayback(place) {
      if (activePlayback && activePlayback.place === place) {
        stopPlayback();
        return;
      }
      stopPlayback();
      const entry = recordingCache.get(place);
      if (!entry) return;
      const url = URL.createObjectURL(entry.blob);
      const audio = new Audio(url);
      activePlayback = { place: place, audio: audio, url: url };
      audio.onended = () => { if (activePlayback && activePlayback.audio === audio) stopPlayback(); };
      const started = audio.play();
      if (started && typeof started.catch === `function`) started.catch(() => { if (activePlayback && activePlayback.audio === audio) stopPlayback(); });
      refreshRecorder(place);
    }

    function recordingExtension(mimeType) {
      if (/mp4|m4a|aac/i.test(mimeType)) return `m4a`;
      if (/ogg/i.test(mimeType)) return `ogg`;
      return `webm`;
    }

    function downloadRecording(place) {
      const entry = recordingCache.get(place);
      if (!entry) return;
      const cfg = recorderConfigs.get(place) || {};
      const stem = cfg.fileStem || `recording`;
      const url = URL.createObjectURL(entry.blob);
      const link = document.createElement(`a`);
      link.href = url;
      link.download = `${stem}_${entry.createdOn}.${recordingExtension(entry.mimeType)}`;
      link.style.display = `none`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }

    // Delete needs a second click ("Confirm Delete") within 3.5 seconds, like Reset.
    async function deleteRecording(place) {
      if (deleteArmedPlace !== place) {
        deleteArmedPlace = place;
        clearTimeout(deleteArmTimer);
        deleteArmTimer = setTimeout(() => {
          const was = deleteArmedPlace;
          deleteArmedPlace = null;
          if (was) refreshRecorder(was);
        }, 3500);
        refreshRecorder(place);
        return;
      }
      deleteArmedPlace = null;
      clearTimeout(deleteArmTimer);
      if (activePlayback && activePlayback.place === place) stopPlayback();
      recordingCache.delete(place);
      await deleteRecordingEntry(place);
      refreshRecorder(place);
    }

    function tallyFiller(place, which) {
      const entry = recordingCache.get(place);
      if (!entry) return;
      entry.fillers[which] = (entry.fillers[which] || 0) + 1;
      const out = document.getElementById(`${recorderDomId(place)}-fillers`);
      if (out) out.textContent = `euh: ${entry.fillers.euh} · hum: ${entry.fillers.hum}`;
      saveRecordingEntry(entry);
    }

    function resetFillers(place) {
      const entry = recordingCache.get(place);
      if (!entry) return;
      entry.fillers = { euh: 0, hum: 0 };
      refreshRecorder(place);
      saveRecordingEntry(entry);
    }

    // Fluency: "Start recording with the countdown" (W50)
    function setRecordWithCountdown(checked) {
      appState.recordWithCountdown = !!checked;
      persistState();
    }

    // "New learner (blank)" starts with no recordings in this file.
    async function clearAllRecordings() {
      stopPlayback();
      recordingCache.clear();
      recorderMessages.clear();
      const store = await recordingsStore(`readwrite`);
      if (store) await requestDone(store.clear());
      recorderConfigs.forEach((_cfg, place) => refreshRecorder(place));
    }

    // Island download names: island_<topic>_<date>
    function islandFileStem(island) {
      const slug = String(island.title || ``).toLowerCase().normalize(`NFD`).replace(/[̀-ͯ]/g, ``)
        .replace(/[^a-z0-9]+/g, `-`).replace(/^-+|-+$/g, ``).slice(0, 40);
      return `island_${slug || `untitled`}`;
    }
