// All sound is synthesised with WebAudio oscillators — no audio files,
// no network, nothing to load. Each effect is one short named function
// so the game code reads like a sound script.

export class SoundBank {
  constructor() {
    this.context = null;
    this.enabled = true;
  }

  ensure() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
    }
    if (this.context.state === 'suspended') void this.context.resume();
  }

  tone(freq, seconds, type, volume, slideTo) {
    if (!this.enabled || !this.context) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    osc.connect(gain).connect(this.context.destination);
    osc.start(now);
    osc.stop(now + seconds);
  }

  // A catch rings higher the longer the combo runs.
  catch(combo) {
    const base = 520 + Math.min(combo, 8) * 55;
    this.tone(base, 0.12, 'sine', 0.16, base * 1.5);
  }

  star() {
    this.tone(880, 0.1, 'triangle', 0.18, 1320);
    setTimeout(() => this.tone(1320, 0.16, 'triangle', 0.16, 1760), 70);
  }

  flip() {
    this.tone(300, 0.07, 'square', 0.07, 520);
  }

  bounce() {
    this.tone(220, 0.06, 'sine', 0.06, 180);
  }

  hit() {
    this.tone(160, 0.28, 'sawtooth', 0.2, 55);
  }

  wave() {
    this.tone(440, 0.09, 'triangle', 0.14, 660);
    setTimeout(() => this.tone(660, 0.12, 'triangle', 0.14, 880), 90);
  }

  start() {
    [523, 659, 784].forEach((f, i) => setTimeout(() => this.tone(f, 0.1, 'triangle', 0.14), i * 80));
  }

  gameOver() {
    [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.15), i * 160));
  }
}
