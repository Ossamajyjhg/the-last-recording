import { AudioTape, SceneId } from '../types/game';

/**
 * Procedural Offline Web Audio Engine
 * Zero external MP3/WAV dependencies: synthesizes rain, wind, indoor room hum,
 * material footsteps, UI/mechanism clicks, and interactive cassette tape playback.
 */
class ProceduralAudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private rainGain: GainNode | null = null;
  private roomHumOsc: OscillatorNode | null = null;
  private roomHumGain: GainNode | null = null;
  private started = false;
  private muted = false;
  private masterVolume = 0.75;

  // Cassette playback state
  private tapePlaying = false;
  private tapeNodeGain: GainNode | null = null;
  private tapeNoiseSource: AudioBufferSourceNode | null = null;
  private voiceInterval: number | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
      this.masterGain.connect(this.ctx.destination);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.4;
      this.ambientGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public initAmbience(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.started || !this.ambientGain) return;
    this.started = true;

    // 1. Continuous Rain / Wind Noise Buffer
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Pink/brownish rain texture
      data[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = data[i];
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = buffer;
    noiseSrc.loop = true;

    this.rainFilter = ctx.createBiquadFilter();
    this.rainFilter.type = 'bandpass';
    this.rainFilter.frequency.value = 950;
    this.rainFilter.Q.value = 0.6;

    this.rainGain = ctx.createGain();
    this.rainGain.gain.value = 0.28;

    noiseSrc.connect(this.rainFilter);
    this.rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.ambientGain);
    noiseSrc.start();

    // 2. Subtle atmospheric room/drone hum (58 Hz + 116 Hz warm mystery undertone)
    this.roomHumOsc = ctx.createOscillator();
    this.roomHumOsc.type = 'sine';
    this.roomHumOsc.frequency.value = 58;
    this.roomHumGain = ctx.createGain();
    this.roomHumGain.gain.value = 0.06;
    this.roomHumOsc.connect(this.roomHumGain);
    this.roomHumGain.connect(this.ambientGain);
    this.roomHumOsc.start();
  }

  public setSceneAmbience(scene: SceneId, isIndoors: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.rainFilter || !this.rainGain || !this.roomHumGain || !this.roomHumOsc) return;
    const now = ctx.currentTime;
    if (scene === SceneId.STATION) {
      this.rainFilter.frequency.setTargetAtTime(isIndoors ? 480 : 1200, now, 0.25);
      this.rainGain.gain.setTargetAtTime(isIndoors ? 0.16 : 0.34, now, 0.25);
      this.roomHumOsc.frequency.setTargetAtTime(58, now, 0.4);
      this.roomHumGain.gain.setTargetAtTime(0.05, now, 0.4);
    } else if (scene === SceneId.ARCHIVE) {
      this.rainFilter.frequency.setTargetAtTime(320, now, 0.3);
      this.rainGain.gain.setTargetAtTime(0.11, now, 0.3);
      this.roomHumOsc.frequency.setTargetAtTime(64, now, 0.4);
      this.roomHumGain.gain.setTargetAtTime(0.08, now, 0.4);
    } else {
      // Basement: muffled wind, deeper sub-hum
      this.rainFilter.frequency.setTargetAtTime(180, now, 0.3);
      this.rainGain.gain.setTargetAtTime(0.05, now, 0.3);
      this.roomHumOsc.frequency.setTargetAtTime(49, now, 0.4);
      this.roomHumGain.gain.setTargetAtTime(0.11, now, 0.4);
    }
  }

  public setVolume(volume: number, muted: boolean): void {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.masterVolume, this.ctx.currentTime, 0.05);
    }
  }

  public playFootstep(surface: 'gravel' | 'wood' | 'concrete'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;

    const now = ctx.currentTime;
    const dur = surface === 'gravel' ? 0.09 : 0.065;
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.35));
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = surface === 'wood' ? 'lowpass' : 'bandpass';
    filter.frequency.value =
      surface === 'gravel'
        ? 1450 + Math.random() * 350
        : surface === 'wood'
          ? 260 + Math.random() * 60
          : 520 + Math.random() * 110;
    filter.Q.value = surface === 'gravel' ? 0.9 : 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(surface === 'gravel' ? 0.14 : 0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
  }

  public playFlashlightClick(): void {
    this.playTone(920, 0.035, 'square', 0.08);
    window.setTimeout(() => this.playTone(1340, 0.025, 'triangle', 0.06), 25);
  }

  public playPaperRustle(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const dur = 0.18;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / data.length) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1800;
    const gain = ctx.createGain();
    gain.gain.value = 0.13;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
  }

  public playDoorCreak(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(92, now + 0.42);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  public playDialClick(): void {
    this.playTone(680, 0.025, 'triangle', 0.09);
  }

  public playUnlockSuccess(): void {
    this.playTone(440, 0.12, 'triangle', 0.11);
    window.setTimeout(() => this.playTone(554.37, 0.14, 'triangle', 0.11), 90);
    window.setTimeout(() => this.playTone(659.25, 0.24, 'sine', 0.12), 180);
  }

  public playDeductionChime(isContradiction: boolean): void {
    if (isContradiction) {
      this.playTone(311, 0.18, 'sawtooth', 0.06);
      window.setTimeout(() => this.playTone(233, 0.35, 'triangle', 0.09), 140);
    } else {
      this.playTone(392, 0.15, 'sine', 0.1);
      window.setTimeout(() => this.playTone(587.33, 0.28, 'sine', 0.1), 110);
    }
  }

  public startTapeDeck(tape: AudioTape, getTime: () => number): void {
    this.stopTapeDeck();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.tapePlaying = true;
    this.playTone(240, 0.06, 'square', 0.09); // mechanical clack

    // Continuous magnetic tape hiss
    const buf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.15;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2100;
    filter.Q.value = 0.8;

    this.tapeNodeGain = ctx.createGain();
    this.tapeNodeGain.gain.value = 0.16;

    src.connect(filter);
    filter.connect(this.tapeNodeGain);
    this.tapeNodeGain.connect(this.masterGain);
    src.start();
    this.tapeNoiseSource = src;

    // Subtle vocal cadence pulse synchronized to active transcript segment
    this.voiceInterval = window.setInterval(() => {
      if (!this.tapePlaying || this.muted) return;
      const t = getTime();
      const seg = tape.segments.find((s) => t >= s.startSec && t < s.endSec);
      if (!seg) return;
      if (seg.isAnomaly) {
        // Spliced anomaly static + urgent low frequency cadence
        this.playTone(175 + Math.random() * 85, 0.09, 'sawtooth', 0.05);
      } else {
        // Soft low analog vocal-formant murmur
        const base = seg.speaker.en.includes('Layla') ? 210 : 128;
        this.playTone(base + Math.random() * 36, 0.07, 'triangle', 0.035);
      }
    }, 180);
  }

  public stopTapeDeck(): void {
    this.tapePlaying = false;
    if (this.voiceInterval !== null) {
      window.clearInterval(this.voiceInterval);
      this.voiceInterval = null;
    }
    if (this.tapeNoiseSource) {
      try {
        this.tapeNoiseSource.stop();
        this.tapeNoiseSource.disconnect();
      } catch {
        // ignore
      }
      this.tapeNoiseSource = null;
    }
    if (this.tapeNodeGain) {
      this.tapeNodeGain.disconnect();
      this.tapeNodeGain = null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }
}

export const AudioManager = new ProceduralAudioManager();
