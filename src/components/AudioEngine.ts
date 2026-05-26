/**
 * High-fidelity Mechanical Watch Escapement Sound Synthesizer
 * Built using the Web Audio API to produce crisp, lightweight ticks.
 */
class MechanicalTickEngine {
  private ctx: AudioContext | null = null;
  private volume: number = 0.3; // Default 30% volume
  private isMuted: boolean = false;

  private initContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
  }

  public playTick(isTock: boolean = false) {
    if (this.isMuted || this.volume === 0) return;

    try {
      this.initContext();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const noise = this.ctx.createWaveShaper(); // or standard noise generator
      const filter = this.ctx.createBiquadFilter();
      const gainNode = this.ctx.createGain();

      // Create a metallic click sound using a high-pitched oscillator complex or noise
      // For a mechanical escapement click, we use a high frequency sine wave or tri wave 
      // with a bandpass filter centered at 3.2 kHz (the tick resonance) and an extremely fast decay.
      
      osc.type = 'triangle';
      // Tick and Tock have slightly different resonant frequencies
      osc.frequency.setValueAtTime(isTock ? 2400 : 2800, this.ctx.currentTime);
      
      // Add metallic harmonic richness
      const fm = this.ctx.createOscillator();
      const fmGain = this.ctx.createGain();
      fm.type = 'sawtooth';
      fm.frequency.setValueAtTime(isTock ? 4800 : 5600, this.ctx.currentTime);
      fmGain.gain.setValueAtTime(300, this.ctx.currentTime);
      
      fm.connect(fmGain);
      fmGain.connect(osc.frequency);

      // Filter settings to render realistic click limits
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(isTock ? 3000 : 3500, this.ctx.currentTime);
      filter.Q.setValueAtTime(12, this.ctx.currentTime);

      // Volume envelope: instantaneous attack, exponential decay (around 15-25ms)
      const duration = isTock ? 0.025 : 0.020;
      gainNode.gain.setValueAtTime(0, this.ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(this.volume * 0.4, this.ctx.currentTime + 0.001);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

      // Connect nodes
      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      fm.connect(gainNode); // Mix subtle broadband click

      // Start and Stop
      fm.start(this.ctx.currentTime);
      osc.start(this.ctx.currentTime);
      
      fm.stop(this.ctx.currentTime + duration);
      osc.stop(this.ctx.currentTime + duration);

    } catch (e) {
      console.warn('Failed to synthesize tick sound due to AudioContext constraint:', e);
    }
  }
}

export const tickEngine = new MechanicalTickEngine();
