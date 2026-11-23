    // =========================================================================
    // SOUND
    // Tones are generated in the browser (Web Audio): no audio files, nothing
    // downloaded or sent anywhere. Browsers only allow sound after a click,
    // so these are only called from button handlers.
    // =========================================================================
    let sharedAudioContext = null;

    function getAudioContext() {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      try {
        if (!sharedAudioContext) sharedAudioContext = new Ctx();
        if (sharedAudioContext.state === `suspended`) sharedAudioContext.resume();
        return sharedAudioContext;
      } catch (e) {
        return null;
      }
    }

    // A short, crisp click for the metronome (about 50 milliseconds).
    function playMetronomeClick() {
      const ctx = getAudioContext();
      if (!ctx) return false;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = `sine`;
      osc.frequency.setValueAtTime(1000, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.15, t + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.06);
      return true;
    }

    // A short, soft two-note chime (about half a second), used by the Prompt Cue.
    function playSoftChime() {
      const ctx = getAudioContext();
      if (!ctx) return false;
      const t = ctx.currentTime + 0.01;
      [[880, 0.08], [1320, 0.035]].forEach(([freq, peak]) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = `sine`;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(peak, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.65);
      });
      return true;
    }
