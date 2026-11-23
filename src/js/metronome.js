    // =========================================================================
    // RHYTHM METRONOME (A6, module 03)
    // 40–160 beats per minute, visual pulse, sound on/off (wording W33).
    // Each beat is scheduled against the clock, not the previous beat, so small
    // timer delays never add up: 60 bpm stays at one beat per second.
    // =========================================================================
    const METRONOME_MIN_BPM = 40;
    const METRONOME_MAX_BPM = 160;
    let metronomeTimerId = null;
    let metronomeNextAt = 0;
    let metronomePulseTimer = null;

    function renderMetronome() {
      const m = appState.metronome;
      const slider = document.getElementById(`slider-bpm`);
      if (slider && Number(slider.value) !== m.bpm) slider.value = m.bpm;
      const readout = document.getElementById(`val-bpm`);
      if (readout) readout.textContent = `${m.bpm} bpm`;
      const startBtn = document.getElementById(`btn-metronome`);
      if (startBtn) {
        startBtn.textContent = metronomeTimerId ? `Stop` : `Start`;
        startBtn.setAttribute(`aria-pressed`, String(!!metronomeTimerId));
      }
      const soundBtn = document.getElementById(`btn-metronome-sound`);
      if (soundBtn) {
        soundBtn.textContent = `Sound: ${m.sound ? `On` : `Off`}`;
        soundBtn.setAttribute(`aria-pressed`, String(m.sound));
      }
    }

    function setMetronomeBpm(val) {
      const bpm = Math.round(Number(val));
      appState.metronome.bpm = Math.min(METRONOME_MAX_BPM, Math.max(METRONOME_MIN_BPM, Number.isFinite(bpm) ? bpm : 60));
      renderMetronome();
      persistState();
    }

    function metronomeBeat() {
      const dot = document.getElementById(`metronome-dot`);
      if (dot) {
        dot.classList.add(`is-beat`);
        clearTimeout(metronomePulseTimer);
        metronomePulseTimer = setTimeout(() => dot.classList.remove(`is-beat`), 110);
      }
      if (appState.metronome.sound) playMetronomeClick();
    }

    function metronomeTick() {
      metronomeBeat();
      const interval = 60000 / appState.metronome.bpm;
      metronomeNextAt += interval;
      const now = performance.now();
      if (now - metronomeNextAt > interval) metronomeNextAt = now + interval; // after a background pause, don't catch up in a burst
      metronomeTimerId = setTimeout(metronomeTick, Math.max(0, metronomeNextAt - now));
    }

    function startMetronome() {
      if (metronomeTimerId) return;
      if (appState.metronome.sound) getAudioContext(); // unlock sound inside the click
      metronomeNextAt = performance.now();
      metronomeTick();
      renderMetronome();
    }

    function stopMetronome() {
      clearTimeout(metronomeTimerId);
      metronomeTimerId = null;
      renderMetronome();
    }

    function toggleMetronome() {
      if (metronomeTimerId) stopMetronome();
      else startMetronome();
    }

    function toggleMetronomeSound() {
      appState.metronome.sound = !appState.metronome.sound;
      if (appState.metronome.sound) getAudioContext();
      renderMetronome();
      persistState();
    }
