class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmInterval = null;
    this.noteIndex = 0;
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.startBGM();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, duration = 0.12, type = "sine", volume = 0.12) {
    if (this.muted || !this.ctx) return;
    if (this.ctx.state === "suspended") this.ctx.resume();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      this.ctx.currentTime + duration
    );

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playJump() {
    this.playTone(320, 0.12, "triangle", 0.1);
  }

  playPickup() {
    this.playTone(440, 0.1, "sine", 0.12);
    setTimeout(() => this.playTone(587, 0.14, "sine", 0.1), 70);
  }

  playWin() {
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.22, "triangle", 0.12), i * 90);
    });
  }

  playFail() {
    this.playTone(220, 0.2, "sawtooth", 0.09);
    setTimeout(() => this.playTone(165, 0.28, "sawtooth", 0.09), 120);
  }

  startBGM() {
    if (this.bgmInterval) return;
    // Gentle pentatonic plucked-loom motif
    const notes = [261.6, 293.7, 329.6, 392.0, 440.0, 392.0, 329.6, 293.7];
    this.bgmInterval = setInterval(() => {
      if (!this.muted && this.ctx && this.ctx.state === "running") {
        const freq = notes[this.noteIndex % notes.length];
        this.playTone(freq, 0.35, "sine", 0.035);
        this.noteIndex++;
      }
    }, 650);
  }
}

export const sound = new SoundEngine();
