// ============================================================
// BEAT EDGE - Audio Engine
// Web Audio API based sound system for hit SFX and metronome
// Uses performance.now() for accurate game timer
// ============================================================

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;

  // Timer state using performance.now() for accuracy
  private startPerfTime: number = 0;
  private pauseOffset: number = 0;
  private isTimerRunning: boolean = false;

  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.connect(this.ctx.destination);
    this.sfxGain = this.ctx.createGain();
    this.sfxGain.connect(this.masterGain);
    this.bgmGain = this.ctx.createGain();
    this.bgmGain.connect(this.masterGain);
  }

  resume() {
    if (this.ctx?.state === "suspended") {
      this.ctx.resume();
    }
  }

  setVolume(vol: number) {
    if (this.masterGain) this.masterGain.gain.value = vol;
  }

  setSfxVolume(vol: number) {
    if (this.sfxGain) this.sfxGain.gain.value = vol;
  }

  setBgmVolume(vol: number) {
    if (this.bgmGain) this.bgmGain.gain.value = vol;
  }

  // Generate procedural hit sound using oscillators
  playHitSound(type: "perfect" | "great" | "good" | "bad" | "miss" = "perfect") {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    const now = ctx.currentTime;

    switch (type) {
      case "perfect":
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(1320, now + 0.05);
        filter.type = "highpass";
        filter.frequency.value = 500;
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        break;
      case "great":
        osc.type = "sine";
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.04);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        break;
      case "good":
        osc.type = "triangle";
        osc.frequency.setValueAtTime(440, now);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        break;
      case "bad":
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.08);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        break;
      case "miss":
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.1);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        break;
    }

    osc.start(now);
    osc.stop(now + 0.2);
  }

  // Get current playback time in ms (using performance.now for accuracy)
  getCurrentTime(): number {
    if (!this.isTimerRunning) return this.pauseOffset;
    return performance.now() - this.startPerfTime + this.pauseOffset;
  }

  startTimer(offsetMs: number = 0) {
    this.startPerfTime = performance.now();
    this.pauseOffset = offsetMs;
    this.isTimerRunning = true;
  }

  pauseTimer() {
    if (!this.isTimerRunning) return;
    this.pauseOffset = this.getCurrentTime();
    this.isTimerRunning = false;
  }

  resumeTimer() {
    this.startPerfTime = performance.now();
    this.isTimerRunning = true;
  }

  stopTimer() {
    this.isTimerRunning = false;
    this.pauseOffset = 0;
    this.startPerfTime = 0;
  }

  // Play a metronome tick for beat feedback
  playMetronomeTick(isDownbeat: boolean = false) {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(this.sfxGain);
    const now = ctx.currentTime;
    osc.frequency.value = isDownbeat ? 1000 : 800;
    osc.type = "square";
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  destroy() {
    this.ctx?.close();
    this.ctx = null;
  }
}

export const audioEngine = new AudioEngine();
