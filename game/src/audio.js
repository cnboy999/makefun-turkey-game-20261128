// All sound is synthesised live with the Web Audio API — no audio files.
// A small synth voice for effects, plus a quiet music-box loop for the run.
export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  /** Create the audio context on the first user gesture (browsers require it). */
  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.context = new AudioContext();
    this.master = this.context.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.context.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  /** One oscillator note with an envelope: frequency slides from f0 to f1. */
  tone({ type = 'sine', f0 = 440, f1 = null, seconds = 0.15, volume = 0.25, when = 0 }) {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime + when;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t0);
    if (f1 !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  /** A short burst of filtered noise (whooshes and thuds). */
  noise({ seconds = 0.2, volume = 0.2, frequency = 800, when = 0 }) {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime + when;
    const length = Math.max(1, Math.floor(this.context.sampleRate * seconds));
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = frequency;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(t0);
  }

  jump() {
    this.tone({ type: 'square', f0: 280, f1: 620, seconds: 0.14, volume: 0.12 });
  }

  slide() {
    this.noise({ seconds: 0.18, volume: 0.1, frequency: 1200 });
  }

  corn() {
    this.tone({ type: 'sine', f0: 880, seconds: 0.09, volume: 0.2 });
    this.tone({ type: 'sine', f0: 1318, seconds: 0.12, volume: 0.18, when: 0.07 });
  }

  pumpkin() {
    this.tone({ type: 'triangle', f0: 523, seconds: 0.14, volume: 0.2 });
    this.tone({ type: 'triangle', f0: 659, seconds: 0.14, volume: 0.2, when: 0.09 });
    this.tone({ type: 'triangle', f0: 784, seconds: 0.2, volume: 0.2, when: 0.18 });
  }

  hit() {
    this.noise({ seconds: 0.25, volume: 0.3, frequency: 500 });
    this.tone({ type: 'sawtooth', f0: 160, f1: 60, seconds: 0.25, volume: 0.2 });
  }

  caught() {
    const notes = [392, 330, 262, 196];
    notes.forEach((f, i) => this.tone({ type: 'sawtooth', f0: f, seconds: 0.3, volume: 0.16, when: i * 0.22 }));
  }

  escape() {
    const notes = [523, 659, 784, 1047, 1319];
    notes.forEach((f, i) => this.tone({ type: 'triangle', f0: f, seconds: 0.35, volume: 0.2, when: i * 0.11 }));
  }

  // A gentle music-box loop: a pentatonic walk over a low root note.
  // It starts with the run and stops on the end screens.
  startMusic() {
    if (!this.context || this.musicTimer) return;
    const melody = [523, 587, 659, 784, 880, 784, 659, 587];
    const roots = [131, 131, 175, 196];
    this.musicStep = 0;
    this.musicTimer = window.setInterval(() => {
      if (this.muted) return;
      const step = this.musicStep;
      this.tone({ type: 'sine', f0: melody[step % melody.length], seconds: 0.5, volume: 0.05 });
      if (step % 2 === 0) {
        this.tone({ type: 'sine', f0: roots[(step / 2) % roots.length], seconds: 0.9, volume: 0.04 });
      }
      this.musicStep += 1;
    }, 320);
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
