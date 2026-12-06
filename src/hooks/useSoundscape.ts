import { useCallback, useEffect, useRef, useState } from 'react';
import { SoundscapeEngine } from '../features/audio/SoundscapeEngine';
import type { SoundscapeType } from '../types/experience';

/**
 * Manages optional local Web Audio ambient soundscapes (muted by default).
 */
export function useSoundscape(onAnnounce: (message: string) => void) {
  const engineRef = useRef<SoundscapeEngine | null>(null);
  const [soundscape, setSoundscape] = useState<SoundscapeType>('none');
  const [volume, setVolume] = useState<number>(0.35);
  const [audioUnavailable, setAudioUnavailable] = useState<boolean>(false);

  useEffect(() => {
    const engine = new SoundscapeEngine();
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const selectSoundscape = useCallback(
    (nextType: SoundscapeType) => {
      const engine = engineRef.current;
      if (!engine) {
        return;
      }
      const started = engine.start(nextType, volume);
      if (!started) {
        setAudioUnavailable(true);
        setSoundscape('none');
        onAnnounce('Web Audio is unavailable in this browser environment.');
        return;
      }
      setAudioUnavailable(false);
      setSoundscape(nextType);
      onAnnounce(
        nextType === 'none'
          ? 'Ambient soundscape turned off.'
          : `Ambient soundscape set to ${nextType}.`,
      );
    },
    [onAnnounce, volume],
  );

  const updateVolume = useCallback((nextVolume: number) => {
    const bounded = Math.min(1, Math.max(0, nextVolume));
    setVolume(bounded);
    engineRef.current?.setVolume(bounded);
  }, []);

  return {
    soundscape,
    volume,
    audioUnavailable,
    selectSoundscape,
    updateVolume,
  };
}
