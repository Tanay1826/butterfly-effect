/**
 * Lightweight, zero-asset Web Audio API synthesizer for gentle organic game sounds.
 * Sound is muted by default and respects user preferences.
 */
class SoundService {
  private ctx: AudioContext | null = null;
  private enabled = false;

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    delaySec = 0,
    type: OscillatorType = 'sine',
    peakGain = 0.08
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peakGain, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + durationSec + 0.02);
  }

  playSelect() {
    this.playTone(523.25, 0.09, 0, 'triangle', 0.05);
  }

  playPlantTree() {
    this.playTone(196, 0.16, 0, 'triangle', 0.07);
    this.playTone(392, 0.22, 0.06, 'sine', 0.06);
    this.playTone(587.33, 0.25, 0.12, 'sine', 0.05);
  }

  playFlowerBloom() {
    this.playTone(523.25, 0.18, 0, 'sine', 0.05);
    this.playTone(659.25, 0.2, 0.06, 'sine', 0.05);
    this.playTone(783.99, 0.24, 0.12, 'sine', 0.06);
  }

  playWaterFlow() {
    this.playTone(440, 0.16, 0, 'sine', 0.04);
    this.playTone(587.33, 0.18, 0.07, 'sine', 0.05);
    this.playTone(880, 0.24, 0.14, 'sine', 0.04);
  }

  playBeeActivate() {
    this.playTone(320, 0.14, 0, 'triangle', 0.04);
    this.playTone(659.25, 0.18, 0.08, 'sine', 0.06);
    this.playTone(987.77, 0.22, 0.14, 'sine', 0.05);
  }

  playChallengeWin() {
    const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.35, idx * 0.08, 'sine', 0.065);
    });
  }

  playForestComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.42, idx * 0.09, 'triangle', 0.06);
    });
  }
}

export const soundService = new SoundService();
