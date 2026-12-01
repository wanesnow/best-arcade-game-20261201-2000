export class StormSound {
  constructor() { this.context = null; this.master = null; this._muted = false; }

  get muted() { return this._muted; }
  set muted(value) {
    this._muted = Boolean(value);
    if (this.master) this.master.gain.setTargetAtTime(this._muted ? 0 : 1, this.context.currentTime, 0.008);
  }

  unlock() {
    if (!this.context) {
      try { this.context = new AudioContext(); } catch { return; }
      this.master = this.context.createGain();
      this.master.gain.value = this.muted ? 0 : 1;
      this.master.connect(this.context.destination);
    }
    if (this.context.state === 'suspended') this.context.resume().catch(() => {});
  }

  tone(frequency, duration, type = 'sine', volume = 0.06, delay = 0) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.75, start + duration);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(volume, start + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.001, start + duration);
    oscillator.connect(envelope).connect(this.master);
    oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  play(event) {
    if (event === 'weave') this.tone(220, 0.15, 'triangle', 0.035);
    if (event === 'cancel') this.tone(170, 0.12, 'triangle', 0.025);
    if (event === 'harvest') [440, 554, 659, 880].forEach((note, index) => this.tone(note, 0.28, 'sine', 0.06, index * 0.055));
    if (event === 'hit') { this.tone(100, 0.3, 'sawtooth', 0.08); this.tone(65, 0.4, 'triangle', 0.1); }
    if (event === 'wave') [330, 440, 660].forEach((note, index) => this.tone(note, 0.5, 'triangle', 0.055, index * 0.13));
    if (event === 'over') [330, 260, 165].forEach((note, index) => this.tone(note, 0.5, 'triangle', 0.06, index * 0.18));
    if (event === 'rift') [180, 240, 180].forEach((note, index) => this.tone(note, 0.16, 'triangle', 0.045, index * 0.17));
  }
}
