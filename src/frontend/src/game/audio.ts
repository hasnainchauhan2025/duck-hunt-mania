import type { SoundType } from "./types";

class AudioManager {
  private ctx: AudioContext | null = null;
  private muted = false;
  private volume = 0.8; // 0–1 normalized
  private masterGain: GainNode | null = null;

  private getCtx(): AudioContext {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
    }
    return this.ctx;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : this.volume,
        this.getCtx().currentTime,
        0.05,
      );
    }
  }

  /** Set master volume level (0–1). Applies immediately unless muted. */
  setVolume(level: number): void {
    this.volume = Math.max(0, Math.min(1, level));
    if (this.masterGain && !this.muted) {
      this.masterGain.gain.setTargetAtTime(
        this.volume,
        this.getCtx().currentTime,
        0.05,
      );
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  resume(): void {
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  play(type: SoundType): void {
    try {
      const ctx = this.getCtx();
      if (ctx.state === "suspended") ctx.resume();
      const dest = this.masterGain ?? ctx.destination;

      switch (type) {
        case "gunshot":
          this.playGunshot(ctx, dest);
          break;
        case "duckHit":
          this.playDuckHit(ctx, dest);
          break;
        case "duckQuack":
          this.playQuack(ctx, dest);
          break;
        case "duckEscape":
          this.playEscape(ctx, dest);
          break;
        case "comboUp":
          this.playComboUp(ctx, dest);
          break;
        case "gameOver":
          this.playGameOver(ctx, dest);
          break;
        case "countDown":
          this.playCountDown(ctx, dest);
          break;
      }
    } catch {
      // Silently ignore audio errors
    }
  }

  private playGunshot(ctx: AudioContext, dest: AudioNode): void {
    const now = ctx.currentTime;
    // Noise burst
    const bufSize = ctx.sampleRate * 0.08;
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++)
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 400;
    filter.Q.value = 0.5;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(now);

    // Low thump
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(80, now);
    osc.frequency.exponentialRampToValueAtTime(20, now + 0.1);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.5, now);
    g2.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(g2);
    g2.connect(dest);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  private playDuckHit(ctx: AudioContext, dest: AudioNode): void {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "square";
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.15);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  private playQuack(ctx: AudioContext, dest: AudioNode): void {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(350, now);
    osc.frequency.setValueAtTime(420, now + 0.05);
    osc.frequency.setValueAtTime(350, now + 0.1);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  private playEscape(ctx: AudioContext, dest: AudioNode): void {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(100, now + 0.3);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  private playComboUp(ctx: AudioContext, dest: AudioNode): void {
    const now = ctx.currentTime;
    const freqs = [523, 659, 784];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = f;
      const gain = ctx.createGain();
      const t = now + i * 0.06;
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  private playGameOver(ctx: AudioContext, dest: AudioNode): void {
    const now = ctx.currentTime;
    const freqs = [392, 349, 330, 262];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = "square";
      osc.frequency.value = f;
      const gain = ctx.createGain();
      const t = now + i * 0.18;
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  private playCountDown(ctx: AudioContext, dest: AudioNode): void {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = 880;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.12);
  }
}

export const audioManager = new AudioManager();
