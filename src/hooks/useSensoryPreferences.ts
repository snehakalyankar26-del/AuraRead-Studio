import { useCallback, useEffect, useState } from 'react';
import { createDefaultPreferences, SENSORY_PRESETS } from '../constants/sensoryPresets';
import type { SensoryPreferences, SensoryProfileId } from '../types/experience';
import { parsePresetJson, serializePreferences } from '../utils/presetSerialization';
import { loadStoredPreferences, saveStoredPreferences } from '../utils/storage';

function detectSystemDarkPreference(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function applyCssTokens(preferences: SensoryPreferences): void {
  const root = document.documentElement;
  root.setAttribute('data-theme', preferences.theme);
  root.setAttribute('data-font', preferences.fontFamily);
  root.style.setProperty('--reader-font-size', `${String(preferences.fontSizePx)}px`);
  root.style.setProperty('--reader-line-height', String(preferences.lineHeight));
  root.style.setProperty('--reader-letter-spacing', `${String(preferences.letterSpacingEm)}em`);
  root.style.setProperty('--reader-measure', `${String(preferences.measureCh)}ch`);
}

function buildInitialPreferences(): SensoryPreferences {
  return loadStoredPreferences(createDefaultPreferences(detectSystemDarkPreference()));
}

function usePreferenceMutators(
  setPreferences: (
    updater: SensoryPreferences | ((prev: SensoryPreferences) => SensoryPreferences),
  ) => void,
  onAnnounce: (message: string) => void,
) {
  const applyPreset = useCallback(
    (presetId: Exclude<SensoryProfileId, 'custom'>) => {
      const preset = SENSORY_PRESETS.find((item) => item.id === presetId);
      if (!preset) {
        return;
      }
      setPreferences({ ...preset.preferences });
      onAnnounce(`Applied ${preset.label} sensory profile.`);
    },
    [onAnnounce, setPreferences],
  );

  const updatePreference = useCallback(
    <K extends keyof Omit<SensoryPreferences, 'profileId'>>(
      key: K,
      value: SensoryPreferences[K],
    ) => {
      setPreferences((prev) => ({ ...prev, profileId: 'custom', [key]: value }));
    },
    [setPreferences],
  );

  return { applyPreset, updatePreference };
}

/**
 * Manages adaptive sensory preferences, preset switching, CSS tokens, and JSON portability.
 */
export function useSensoryPreferences(onAnnounce: (message: string) => void) {
  const [preferences, setPreferences] = useState<SensoryPreferences>(buildInitialPreferences);

  useEffect(() => {
    applyCssTokens(preferences);
    saveStoredPreferences(preferences);
  }, [preferences]);

  const mutators = usePreferenceMutators(setPreferences, onAnnounce);

  const resetPreferences = useCallback(() => {
    setPreferences(createDefaultPreferences(detectSystemDarkPreference()));
    onAnnounce('Restored default sensory preferences.');
  }, [onAnnounce]);

  const importPreset = useCallback(
    (rawJson: string): string | null => {
      const defaults = createDefaultPreferences(detectSystemDarkPreference());
      const result = parsePresetJson(rawJson, defaults);
      if (result.errorMessage) {
        return result.errorMessage;
      }
      setPreferences(result.value);
      onAnnounce('Imported custom sensory profile.');
      return null;
    },
    [onAnnounce],
  );

  const exportPresetJson = useCallback(() => serializePreferences(preferences), [preferences]);

  return { preferences, ...mutators, resetPreferences, importPreset, exportPresetJson };
}
