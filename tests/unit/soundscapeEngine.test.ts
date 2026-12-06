import { afterEach, describe, expect, it, vi } from 'vitest';
import { SoundscapeEngine } from '../../src/features/audio/SoundscapeEngine';

describe('SoundscapeEngine', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns false gracefully when AudioContext is unavailable', () => {
    vi.stubGlobal('AudioContext', undefined);
    const engine = new SoundscapeEngine();
    expect(engine.start('pinkNoise', 0.5)).toBe(false);
    engine.dispose();
  });

  it('synthesizes pink noise and dual-tone soundscapes when AudioContext is present', () => {
    const stopMock = vi.fn();
    const disconnectMock = vi.fn();
    const startMock = vi.fn();
    const connectMock = vi.fn();
    const setValueAtTimeMock = vi.fn();
    const closeMock = vi.fn().mockResolvedValue(undefined);

    class FakeAudioContext {
      public state = 'suspended';
      public sampleRate = 8000;
      public currentTime = 0;
      public destination = {};
      public resume = vi.fn().mockResolvedValue(undefined);
      public close = closeMock;
      public createGain() {
        return {
          connect: connectMock,
          gain: { setValueAtTime: setValueAtTimeMock },
        };
      }
      public createBuffer(_channels: number, length: number) {
        const channel = new Float32Array(length);
        return { getChannelData: () => channel };
      }
      public createBufferSource() {
        return {
          buffer: null,
          loop: false,
          connect: connectMock,
          start: startMock,
          stop: stopMock,
          disconnect: disconnectMock,
        };
      }
      public createOscillator() {
        return {
          type: 'sine',
          frequency: { value: 0 },
          connect: connectMock,
          start: startMock,
          stop: stopMock,
          disconnect: disconnectMock,
        };
      }
    }

    vi.stubGlobal('AudioContext', FakeAudioContext);
    const engine = new SoundscapeEngine();

    expect(engine.start('pinkNoise', 0.4)).toBe(true);
    expect(engine.start('binauralFocus', 0.6)).toBe(true);
    expect(engine.start('warmDrone', 0.3)).toBe(true);
    engine.setVolume(0.8);
    expect(engine.start('none', 0.5)).toBe(true);
    engine.dispose();
    expect(stopMock).toHaveBeenCalled();
    expect(closeMock).toHaveBeenCalled();
  });
});
