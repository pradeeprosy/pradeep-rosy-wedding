"use client";

class TempleAudioEngine {
  private ctx: AudioContext | null = null;
  private unlocked = false;
  private muted = true; // Starts silent until guest gesture or toggle
  private ambientGain: GainNode | null = null;
  private ambientOscs: OscillatorNode[] = [];

  unlock() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    this.unlocked = true;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted) {
      this.unlock();
      this.startAmbient();
    } else {
      this.stopAmbient();
    }
  }

  isMuted() {
    return this.muted;
  }

  private startAmbient() {
    if (!this.ctx || !this.unlocked || this.muted) return;
    if (this.ambientGain) {
      this.ambientGain.gain.setTargetAtTime(0.035, this.ctx.currentTime, 0.6);
      return;
    }

    // Subtle warm tanpura-inspired fifth drone (Sa - Pa - Sa)
    const master = this.ctx.createGain();
    master.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    master.gain.setTargetAtTime(0.032, this.ctx.currentTime, 1.2);
    master.connect(this.ctx.destination);
    this.ambientGain = master;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    filter.connect(master);

    const freqs = [130.81, 196.0, 261.63];
    this.ambientOscs = freqs.map((f, idx) => {
      const osc = this.ctx!.createOscillator();
      osc.type = idx === 1 ? "triangle" : "sine";
      osc.frequency.value = f;
      const g = this.ctx!.createGain();
      g.gain.value = idx === 0 ? 0.5 : 0.25;
      osc.connect(g);
      g.connect(filter);
      osc.start();
      return osc;
    });
  }

  private stopAmbient() {
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.3);
    }
  }

  playBellChime(baseFreq = 587.33) {
    if (!this.ctx || !this.unlocked || this.muted) return;
    const now = this.ctx.currentTime;
    const partials = [1, 2.0, 2.76, 4.1];
    const gains = [0.18, 0.1, 0.06, 0.03];

    partials.forEach((mult, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq * mult, now);
      gain.gain.setValueAtTime(gains[idx], now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.4 - idx * 0.3);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(now);
      osc.stop(now + 2.5);
    });
  }

  playFlameLight(pitchOffset = 0) {
    if (!this.ctx || !this.unlocked || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(440 + pitchOffset * 55, now);
    osc.frequency.exponentialRampToValueAtTime(880 + pitchOffset * 80, now + 0.25);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.6);
  }

  playPetalShimmer() {
    if (!this.ctx || !this.unlocked || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [659.25, 783.99, 987.77];
    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.04);
      gain.gain.setValueAtTime(0.04, now + idx * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + idx * 0.04 + 0.45);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(now + idx * 0.04);
      osc.stop(now + idx * 0.04 + 0.5);
    });
  }

  playSealConfirm() {
    if (!this.ctx || !this.unlocked || this.muted) return;
    this.playBellChime(440);
    setTimeout(() => this.playBellChime(659.25), 140);
  }
}

export const templeAudio = new TempleAudioEngine();
