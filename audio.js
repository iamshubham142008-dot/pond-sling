(() => {
  'use strict';

  const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5];

  class PondAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.platformMuted = false;
      this.pauseMuted = false;
      this.noiseBuf = null;
      this.feverBeat = 0;
    }

    isEffectivelyMuted() {
      return this.muted || this.platformMuted || this.pauseMuted;
    }

    unlock() {
      if (this.isEffectivelyMuted()) return;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this._buildNoise();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    setUserMuted(flag) {
      this.muted = !!flag;
      this._syncCtxState();
      return this.muted;
    }

    setPlatformMuted(flag) {
      this.platformMuted = !!flag;
      this._syncCtxState();
    }

    setPauseMuted(flag) {
      this.pauseMuted = !!flag;
      this._syncCtxState();
    }

    _syncCtxState() {
      if (!this.ctx) return;
      if (this.isEffectivelyMuted()) {
        if (this.ctx.state === 'running') this.ctx.suspend().catch(() => {});
      } else {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      }
    }

    toggle() {
      this.muted = !this.muted;
      this._syncCtxState();
      if (!this.isEffectivelyMuted()) this.unlock();
      return this.muted;
    }

    _ok() {
      return !this.isEffectivelyMuted() && this.ctx && this.ctx.state === 'running';
    }

    _buildNoise() {
      const sr = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, sr * 1.6, sr);
      const d = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < d.length; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.996 * b0 + w * 0.035;
        b1 = 0.98 * b1 + w * 0.04;
        b2 = 0.94 * b2 + w * 0.06;
        d[i] = (b0 + b1 + b2 + w * 0.25) * 1.25;
      }
      this.noiseBuf = buf;
    }

    // Cute dual-pulse bullfrog ribbit!
    ribbit(pitch = 1) {
      if (!this._ok()) return;
      const t = this.ctx.currentTime;
      [0, 0.085].forEach((delay, idx) => {
        const osc = this.ctx.createOscillator();
        const filt = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        const f0 = (idx === 0 ? 155 : 210) * pitch;
        osc.frequency.setValueAtTime(f0, t + delay);
        osc.frequency.exponentialRampToValueAtTime(f0 * (idx === 0 ? 1.45 : 0.92), t + delay + 0.07);
        filt.type = 'bandpass';
        filt.frequency.setValueAtTime(640 * pitch, t + delay);
        filt.Q.setValueAtTime(4.2, t + delay);
        g.gain.setValueAtTime(0.001, t + delay);
        g.gain.linearRampToValueAtTime(0.085, t + delay + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.075);
        osc.connect(filt).connect(g).connect(this.ctx.destination);
        osc.start(t + delay);
        osc.stop(t + delay + 0.085);
      });
    }

    // Elastic sticky tongue thwip!
    tongueSnap() {
      if (!this._ok()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, t);
      osc.frequency.exponentialRampToValueAtTime(920, t + 0.055);
      osc.frequency.exponentialRampToValueAtTime(340, t + 0.11);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.13);

      if (this.noiseBuf) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.setValueAtTime(1700, t);
        filt.Q.setValueAtTime(2.0, t);
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.08, t);
        ng.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
        src.connect(filt).connect(ng).connect(this.ctx.destination);
        src.start(t, Math.random() * 0.6, 0.07);
      }
    }

    // Juicy bug gulp + ascending pentatonic marimba pop!
    gulp(streak = 1, isGolden = false) {
      if (!this._ok()) return;
      const t = this.ctx.currentTime;
      // Bubble pop
      const b = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      b.type = 'sine';
      b.frequency.setValueAtTime(230, t);
      b.frequency.exponentialRampToValueAtTime(680, t + 0.075);
      bg.gain.setValueAtTime(0.15, t);
      bg.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      b.connect(bg).connect(this.ctx.destination);
      b.start(t);
      b.stop(t + 0.1);

      const note = PENTATONIC[Math.min(streak - 1, PENTATONIC.length - 1)] || 523.25;
      const chord = isGolden ? [note, note * 1.25, note * 1.5, note * 2] : [note, note * 1.5];
      chord.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        const st = t + 0.03 + i * 0.025;
        osc.frequency.setValueAtTime(f, st);
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(isGolden ? 0.1 : 0.08 / (i * 0.6 + 1), st + 0.008);
        g.gain.exponentialRampToValueAtTime(0.001, st + (isGolden ? 0.42 : 0.28));
        osc.connect(g).connect(this.ctx.destination);
        osc.start(st);
        osc.stop(st + 0.46);
      });
    }

    // Ultra-crisp wasp baseball-parry THWACK + bell ting!
    parry() {
      if (!this._ok()) return;
      const t = this.ctx.currentTime;
      // Wood/pan crack
      const o1 = this.ctx.createOscillator();
      const g1 = this.ctx.createGain();
      o1.type = 'square';
      o1.frequency.setValueAtTime(520, t);
      o1.frequency.exponentialRampToValueAtTime(140, t + 0.065);
      g1.gain.setValueAtTime(0.18, t);
      g1.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      o1.connect(g1).connect(this.ctx.destination);
      o1.start(t);
      o1.stop(t + 0.09);

      // Golden metallic ping
      [1174.66, 1760, 2349.32].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t + 0.01);
        g.gain.setValueAtTime(0.11 / (i + 1), t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
        osc.connect(g).connect(this.ctx.destination);
        osc.start(t + 0.01);
        osc.stop(t + 0.36);
      });
    }

    // Parried wasp smashes into enemy/turtle!
    homeRun() {
      if (!this._ok()) return;
      const t = this.ctx.currentTime;
      const boom = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      boom.type = 'triangle';
      boom.frequency.setValueAtTime(220, t);
      boom.frequency.exponentialRampToValueAtTime(52, t + 0.22);
      g.gain.setValueAtTime(0.28, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      boom.connect(g).connect(this.ctx.destination);
      boom.start(t);
      boom.stop(t + 0.28);

      [659.25, 783.99, 1046.5].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const ng = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t + i * 0.03);
        ng.gain.setValueAtTime(0.1, t + i * 0.03);
        ng.gain.exponentialRampToValueAtTime(0.001, t + 0.35 + i * 0.03);
        osc.connect(ng).connect(this.ctx.destination);
        osc.start(t + i * 0.03);
        osc.stop(t + 0.42);
      });
    }

    // Lilypad leap spring + splash plop
    hop() {
      if (!this._ok()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(190, t);
      osc.frequency.exponentialRampToValueAtTime(480, t + 0.09);
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.12);
    }

    splash(size = 1) {
      if (!this._ok() || !this.noiseBuf) return;
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(size > 1.2 ? 950 : 1200, t);
      filt.frequency.exponentialRampToValueAtTime(320, t + 0.18 * size);
      filt.Q.setValueAtTime(0.85, t);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.16 * Math.min(size, 1.8), t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22 * size);
      src.connect(filt).connect(g).connect(this.ctx.destination);
      src.start(t, Math.random() * 0.5, 0.26 * size);
    }

    // Giant Pike warning rumble
    pikeBubble() {
      if (!this._ok()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, t);
      osc.frequency.exponentialRampToValueAtTime(220, t + 0.11);
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    }

    pikeChomp() {
      if (!this._ok()) return;
      const t = this.ctx.currentTime;
      this.splash(1.9);
      const jaw = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      jaw.type = 'sawtooth';
      jaw.frequency.setValueAtTime(130, t);
      jaw.frequency.exponentialRampToValueAtTime(42, t + 0.2);
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(520, t);
      g.gain.setValueAtTime(0.22, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      jaw.connect(filt).connect(g).connect(this.ctx.destination);
      jaw.start(t);
      jaw.stop(t + 0.26);
    }

    hurt() {
      if (!this._ok()) return;
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(260, t);
      o.frequency.exponentialRampToValueAtTime(85, t + 0.22);
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(880, t);
      g.gain.setValueAtTime(0.2, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      o.connect(f).connect(g).connect(this.ctx.destination);
      o.start(t);
      o.stop(t + 0.27);
    }

    shieldBlock() {
      if (!this._ok()) return;
      const t = this.ctx.currentTime;
      [440, 660, 880].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t + i * 0.02);
        g.gain.setValueAtTime(0.11, t + i * 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(g).connect(this.ctx.destination);
        osc.start(t + i * 0.02);
        osc.stop(t + 0.3);
      });
    }

    waveClear() {
      if (!this._ok()) return;
      const t = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        const st = t + i * 0.075;
        osc.frequency.setValueAtTime(f, st);
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(0.11, st + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.65);
        osc.connect(g).connect(this.ctx.destination);
        osc.start(st);
        osc.stop(st + 0.7);
      });
    }

    pickPerk() {
      if (!this._ok()) return;
      this.ribbit(1.18);
      const t = this.ctx.currentTime;
      [659.25, 987.77].forEach((f, i) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, t + 0.06 + i * 0.06);
        g.gain.setValueAtTime(0.1, t + 0.06 + i * 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        o.connect(g).connect(this.ctx.destination);
        o.start(t + 0.06 + i * 0.06);
        o.stop(t + 0.45);
      });
    }

    feverTick() {
      if (!this._ok()) return;
      const pattern = [0, 2, 4, 2, 3, 5, 4, 7];
      const f = PENTATONIC[pattern[this.feverBeat % pattern.length]];
      this.feverBeat++;
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.038, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      o.connect(g).connect(this.ctx.destination);
      o.start(t);
      o.stop(t + 0.18);
    }

    gameOver() {
      if (!this._ok()) return;
      this.ribbit(0.68);
      const t = this.ctx.currentTime;
      [392, 349.23, 293.66].forEach((f, i) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, t + i * 0.13);
        g.gain.setValueAtTime(0.1, t + i * 0.13);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.13 + 0.48);
        o.connect(g).connect(this.ctx.destination);
        o.start(t + i * 0.13);
        o.stop(t + i * 0.13 + 0.5);
      });
    }
  }

  window.PondAudio = PondAudio;
})();
