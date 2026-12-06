import type {
  FontFamilyOption,
  SensoryPreferences,
  SensoryProfileId,
  SoundscapeType,
  ThemeMode,
} from '../types/experience';

/**
 * Metadata and preset values for each neuro-inclusive sensory profile.
 */
export interface SensoryPresetDefinition {
  readonly id: Exclude<SensoryProfileId, 'custom'>;
  readonly label: string;
  readonly description: string;
  readonly preferences: SensoryPreferences;
}

/**
 * Curated neuro-inclusive sensory profiles ready for one-click switching.
 */
export const SENSORY_PRESETS: readonly SensoryPresetDefinition[] = [
  {
    id: 'focusFlow',
    label: 'Focus Flow',
    description: 'Balanced contrast, saccade anchors, and crisp editorial rhythm.',
    preferences: {
      profileId: 'focusFlow',
      theme: 'light',
      fontFamily: 'sans',
      fontSizePx: 18,
      lineHeight: 1.65,
      letterSpacingEm: 0.01,
      measureCh: 64,
      anchorHighlight: true,
      focusSpotlight: false,
      wordsPerMinute: 240,
      chunkSize: 1,
    },
  },
  {
    id: 'dyslexiaEase',
    label: 'Dyslexia Ease',
    description: 'Warm paper surface, wide letter tracking, and active paragraph spotlight.',
    preferences: {
      profileId: 'dyslexiaEase',
      theme: 'sepia',
      fontFamily: 'humanist',
      fontSizePx: 20,
      lineHeight: 1.9,
      letterSpacingEm: 0.06,
      measureCh: 56,
      anchorHighlight: true,
      focusSpotlight: true,
      wordsPerMinute: 190,
      chunkSize: 1,
    },
  },
  {
    id: 'lowStimulation',
    label: 'Low-Stimulation',
    description: 'Muted sage palette, gentle measure, and zero anchor emphasis.',
    preferences: {
      profileId: 'lowStimulation',
      theme: 'sage',
      fontFamily: 'serif',
      fontSizePx: 19,
      lineHeight: 1.8,
      letterSpacingEm: 0.02,
      measureCh: 60,
      anchorHighlight: false,
      focusSpotlight: true,
      wordsPerMinute: 200,
      chunkSize: 2,
    },
  },
  {
    id: 'highContrastNight',
    label: 'High-Contrast Night',
    description: 'Deep slate surface with luminous ink for low-light focus sessions.',
    preferences: {
      profileId: 'highContrastNight',
      theme: 'dark',
      fontFamily: 'sans',
      fontSizePx: 19,
      lineHeight: 1.7,
      letterSpacingEm: 0.02,
      measureCh: 62,
      anchorHighlight: true,
      focusSpotlight: true,
      wordsPerMinute: 250,
      chunkSize: 1,
    },
  },
];

/**
 * Human-readable labels for color themes.
 */
export const THEME_LABELS: Record<ThemeMode, string> = {
  light: 'Daylight Editorial',
  sepia: 'Warm Paper',
  sage: 'Low-Stimulation Sage',
  dark: 'High-Contrast Night',
};

/**
 * Human-readable labels for typography families.
 */
export const FONT_LABELS: Record<FontFamilyOption, string> = {
  sans: 'Clean Sans',
  humanist: 'Open Humanist',
  serif: 'Editorial Serif',
  mono: 'Technical Mono',
};

/**
 * Human-readable labels and short hints for on-device procedural soundscapes.
 */
export const SOUNDSCAPE_LABELS: Record<SoundscapeType, string> = {
  none: 'Silent (Off)',
  pinkNoise: 'Soft Pink Rain',
  binauralFocus: 'Calm 40Hz Focus',
  warmDrone: 'Warm Ambient Hum',
};

/**
 * Builds default sensory preferences respecting system color-scheme preference.
 */
export function createDefaultPreferences(prefersDark: boolean): SensoryPreferences {
  const defaultPreset = prefersDark ? SENSORY_PRESETS[3] : SENSORY_PRESETS[0];
  if (!defaultPreset) {
    throw new Error('Built-in sensory presets are missing.');
  }
  return { ...defaultPreset.preferences };
}
