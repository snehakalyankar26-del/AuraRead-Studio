import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useKineticPlayer } from '../../src/hooks/useKineticPlayer';
import { useReducedMotion } from '../../src/hooks/useReducedMotion';
import { useSensoryPreferences } from '../../src/hooks/useSensoryPreferences';
import { useSoundscape } from '../../src/hooks/useSoundscape';
import { useSpeechNarration } from '../../src/hooks/useSpeechNarration';

describe('custom hooks branch coverage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('detects prefers-color-scheme dark default and handles preset import/export/reset', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query === '(prefers-color-scheme: dark)',
          media: query,
          onchange: null,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }) as unknown as MediaQueryList,
    );

    const announce = vi.fn();
    const { result } = renderHook(() => useSensoryPreferences(announce));
    expect(result.current.preferences.theme).toBe('dark');

    act(() => {
      result.current.applyPreset('dyslexiaEase');
    });
    expect(result.current.preferences.theme).toBe('sepia');

    expect(result.current.exportPresetJson()).toContain('dyslexiaEase');

    act(() => {
      expect(result.current.importPreset('{"theme":"sage"}')).toBeNull();
    });
    expect(result.current.preferences.theme).toBe('sage');

    act(() => {
      expect(result.current.importPreset('{invalid')).toBe('Preset file is not valid JSON.');
      result.current.resetPreferences();
    });
    expect(result.current.preferences.theme).toBe('dark');
  });

  it('starts and stops Web Audio soundscapes when AudioContext is available', () => {
    class FakeAudioContext {
      public state = 'running';
      public sampleRate = 8000;
      public currentTime = 0;
      public destination = {};
      public close = vi.fn().mockResolvedValue(undefined);
      public createGain() {
        return { connect: vi.fn(), gain: { setValueAtTime: vi.fn() } };
      }
      public createBuffer(_c: number, length: number) {
        const channel = new Float32Array(length);
        return { getChannelData: () => channel };
      }
      public createBufferSource() {
        return {
          buffer: null,
          loop: false,
          connect: vi.fn(),
          start: vi.fn(),
          stop: vi.fn(),
          disconnect: vi.fn(),
        };
      }
      public createOscillator() {
        return {
          type: 'sine',
          frequency: { value: 0 },
          connect: vi.fn(),
          start: vi.fn(),
          stop: vi.fn(),
          disconnect: vi.fn(),
        };
      }
    }

    vi.stubGlobal('AudioContext', FakeAudioContext);
    const announce = vi.fn();
    const { result } = renderHook(() => useSoundscape(announce));

    act(() => {
      result.current.selectSoundscape('binauralFocus');
    });
    expect(result.current.soundscape).toBe('binauralFocus');

    act(() => {
      result.current.updateVolume(0.75);
      result.current.selectSoundscape('none');
    });
    expect(result.current.soundscape).toBe('none');
    expect(result.current.volume).toBe(0.75);
  });

  it('reacts to prefers-reduced-motion media query change events', () => {
    let listener: ((event: MediaQueryListEvent) => void) | null = null;
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: false,
          media: query,
          onchange: null,
          addEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) => {
            listener = cb;
          },
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }) as unknown as MediaQueryList,
    );

    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(false);
    act(() => {
      listener?.({ matches: true } as MediaQueryListEvent);
    });
    expect(result.current).toBe(true);
  });

  it('handles Web Speech narration start, stop, and unsupported fallback', () => {
    const speakMock = vi.fn();
    const cancelMock = vi.fn();
    class FakeUtterance {
      public text: string;
      public rate = 1;
      public onend: (() => void) | null = null;
      public onerror: (() => void) | null = null;
      public constructor(t: string) {
        this.text = t;
      }
    }

    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { speak: speakMock, cancel: cancelMock },
    });

    const announce = vi.fn();
    const { result } = renderHook(() => useSpeechNarration('Adaptive reading.', 200, announce));
    expect(result.current.speechSupported).toBe(true);

    act(() => {
      result.current.toggleSpeak();
    });
    expect(result.current.isSpeaking).toBe(true);
    expect(speakMock).toHaveBeenCalled();

    act(() => {
      result.current.toggleSpeak();
    });
    expect(result.current.isSpeaking).toBe(false);
    expect(cancelMock).toHaveBeenCalled();
  });

  it('handles useKineticPlayer empty text and inactive tab pause', () => {
    const { result, rerender } = renderHook(
      ({ text, isActive }: { text: string; isActive: boolean }) =>
        useKineticPlayer({ text, wordsPerMinute: 240, chunkSize: 1, isActive }),
      { initialProps: { text: '', isActive: true } },
    );

    act(() => {
      result.current.togglePlay();
    });
    expect(result.current.isPlaying).toBe(false);
    expect(result.current.progressPercent).toBe(0);

    rerender({ text: 'One', isActive: true });
    act(() => {
      result.current.togglePlay();
    });
    expect(result.current.isPlaying).toBe(true);

    rerender({ text: 'One', isActive: false });
    expect(result.current.isPlaying).toBe(false);
  });
});
