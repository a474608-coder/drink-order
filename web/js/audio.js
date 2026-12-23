(function (global) {
  'use strict';

  const DrinkApp = (global.DrinkApp = global.DrinkApp || {});

  /**
   * 原生 Web Audio API 程式化音效引擎（零外部音訊檔案）
   */
  class SoundEngine {
    constructor(store) {
      this.store = store;
      this.ctx = null;
    }

    _ensureContext() {
      if (!this.store.state.soundEnabled) return null;
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      return this.ctx;
    }

    _playTone({ freq, endFreq, type, duration, gain, delay }) {
      const ctx = this._ensureContext();
      if (!ctx) return;

      const start = ctx.currentTime + (delay || 0);
      const dur = duration || 0.08;
      const peakGain = gain || 0.08;

      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, start);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + dur);
      }

      gainNode.gain.setValueAtTime(0.0001, start);
      gainNode.gain.linearRampToValueAtTime(peakGain, start + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + dur + 0.02);
    }

    playClick() {
      this._playTone({ freq: 520, endFreq: 690, type: 'triangle', duration: 0.05, gain: 0.06 });
    }

    playFilter() {
      this._playTone({ freq: 440, endFreq: 560, type: 'sine', duration: 0.06, gain: 0.05 });
    }

    playAddToCart() {
      this._playTone({ freq: 523.25, type: 'sine', duration: 0.09, gain: 0.08, delay: 0 });
      this._playTone({ freq: 659.25, type: 'sine', duration: 0.09, gain: 0.08, delay: 0.06 });
      this._playTone({ freq: 783.99, type: 'triangle', duration: 0.14, gain: 0.09, delay: 0.12 });
    }

    playRemove() {
      this._playTone({ freq: 420, endFreq: 230, type: 'sine', duration: 0.1, gain: 0.07 });
    }

    playSuccess() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this._playTone({
          freq: n,
          type: idx === notes.length - 1 ? 'triangle' : 'sine',
          duration: idx === notes.length - 1 ? 0.24 : 0.1,
          gain: 0.09,
          delay: idx * 0.08
        });
      });
    }

    playError() {
      this._playTone({ freq: 240, endFreq: 190, type: 'sawtooth', duration: 0.11, gain: 0.05, delay: 0 });
      this._playTone({ freq: 190, endFreq: 155, type: 'sawtooth', duration: 0.14, gain: 0.05, delay: 0.12 });
    }
  }

  DrinkApp.SoundEngine = SoundEngine;
})(window);
