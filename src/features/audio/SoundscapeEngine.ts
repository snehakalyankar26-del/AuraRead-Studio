import type { SoundscapeType } from '../../types/experience';

const PINK_NOISE_BUFFER_SECONDS = 2;

function fillPinkNoiseChannel(output: Float32Array): void {
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;

  for (let i = 0; i < output.length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
    b6 = white * 0.115926;
  }
}

/**
 * Procedural Web Audio synthesizer for offline ambient focus soundscapes.
 */
export class SoundscapeEngine {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private stopNodes: Array<() => void> = [];

  /**
   * Starts the selected procedural soundscape at the given normalized volume (0..1).
   */
  public start(type: SoundscapeType, volume: number): boolean {
    this.stop();
    if (type === 'none') {
      return true;
    }
    const audioContext = this.ensureContext();
    if (!audioContext || !this.masterGain) {
      return false;
    }

    if (audioContext.state === 'suspended') {
      void audioContext.resume();
    }
    this.masterGain.gain.setValueAtTime(this.clampVolume(volume) * 0.35, audioContext.currentTime);

    if (type === 'pinkNoise') {
      this.startPinkNoise(audioContext, this.masterGain);
    } else if (type === 'binauralFocus') {
      this.startDualTone(audioContext, this.masterGain, 200, 240);
    } else {
      this.startDualTone(audioContext, this.masterGain, 110, 165);
    }
    return true;
  }

  /**
   * Updates output gain smoothly while a soundscape is active.
   */
  public setVolume(volume: number): void {
    if (!this.context || !this.masterGain) {
      return;
    }
    this.masterGain.gain.setValueAtTime(
      this.clampVolume(volume) * 0.35,
      this.context.currentTime,
    );
  }

  /**
   * Stops all active oscillators or noise buffers immediately.
   */
  public stop(): void {
    for (const cleanup of this.stopNodes) {
      cleanup();
    }
    this.stopNodes = [];
  }

  /**
   * Releases the underlying AudioContext when the workspace unmounts.
   */
  public dispose(): void {
    this.stop();
    if (this.context) {
      void this.context.close();
      this.context = null;
      this.masterGain = null;
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.context && this.masterGain) {
      return this.context;
    }
    if (typeof window === 'undefined' || typeof window.AudioContext === 'undefined') {
      return null;
    }
    try {
      const ctx = new window.AudioContext();
      const gain = ctx.createGain();
      gain.connect(ctx.destination);
      this.context = ctx;
      this.masterGain = gain;
      return ctx;
    } catch {
      return null;
    }
  }

  private startPinkNoise(ctx: AudioContext, destination: GainNode): void {
    const bufferSize = ctx.sampleRate * PINK_NOISE_BUFFER_SECONDS;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    fillPinkNoiseChannel(buffer.getChannelData(0));
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(destination);
    source.start();
    this.stopNodes.push(() => {
      source.stop();
      source.disconnect();
    });
  }

  private startDualTone(
    ctx: AudioContext,
    destination: GainNode,
    leftHz: number,
    rightHz: number,
  ): void {
    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    oscA.type = 'sine';
    oscB.type = 'sine';
    oscA.frequency.value = leftHz;
    oscB.frequency.value = rightHz;
    oscA.connect(destination);
    oscB.connect(destination);
    oscA.start();
    oscB.start();
    this.stopNodes.push(() => {
      oscA.stop();
      oscB.stop();
      oscA.disconnect();
      oscB.disconnect();
    });
  }

  private clampVolume(volume: number): number {
    return Math.min(1, Math.max(0, Number.isFinite(volume) ? volume : 0));
  }
}
