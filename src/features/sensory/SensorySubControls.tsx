import { useId } from 'react';
import { FONT_LABELS, SENSORY_PRESETS, THEME_LABELS } from '../../constants/sensoryPresets';
import type {
  FontFamilyOption,
  SensoryPreferences,
  SensoryProfileId,
  ThemeMode,
} from '../../types/experience';
import { joinClasses } from '../../utils/classNames';
import styles from './SensoryControlPanel.module.css';

interface ProfileGridProps {
  readonly activeProfileId: SensoryProfileId;
  readonly onSelectProfile: (presetId: Exclude<SensoryProfileId, 'custom'>) => void;
}

/**
 * One-click neuro-inclusive sensory profile buttons.
 */
export function ProfileGrid({ activeProfileId, onSelectProfile }: ProfileGridProps) {
  return (
    <div>
      <h3 className={styles.subheading}>Neuro-Inclusive Profiles</h3>
      <div className={styles.presetGrid}>
        {SENSORY_PRESETS.map((preset) => {
          const active = activeProfileId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              className={joinClasses(styles.presetButton, active && styles.presetButtonActive)}
              onClick={() => {
                onSelectProfile(preset.id);
              }}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface SurfaceAndFontSelectsProps {
  readonly theme: ThemeMode;
  readonly fontFamily: FontFamilyOption;
  readonly onChangeTheme: (theme: ThemeMode) => void;
  readonly onChangeFont: (font: FontFamilyOption) => void;
}

/**
 * Dropdown selectors for color surface theme and reading typeface.
 */
export function SurfaceAndFontSelects({
  theme,
  fontFamily,
  onChangeTheme,
  onChangeFont,
}: SurfaceAndFontSelectsProps) {
  const themeId = useId();
  const fontId = useId();
  return (
    <div className={styles.selectGrid}>
      <div className={styles.fieldGroup}>
        <label className={styles.label} htmlFor={themeId}>
          Color Surface
        </label>
        <select
          id={themeId}
          className={styles.select}
          value={theme}
          onChange={(e) => {
            onChangeTheme(e.target.value as ThemeMode);
          }}
        >
          {(Object.keys(THEME_LABELS) as ThemeMode[]).map((key) => (
            <option key={key} value={key}>
              {THEME_LABELS[key]}
            </option>
          ))}
        </select>
      </div>
      <div className={styles.fieldGroup}>
        <label className={styles.label} htmlFor={fontId}>
          Typeface
        </label>
        <select
          id={fontId}
          className={styles.select}
          value={fontFamily}
          onChange={(e) => {
            onChangeFont(e.target.value as FontFamilyOption);
          }}
        >
          {(Object.keys(FONT_LABELS) as FontFamilyOption[]).map((key) => (
            <option key={key} value={key}>
              {FONT_LABELS[key]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

interface FeatureTogglesProps {
  readonly preferences: SensoryPreferences;
  readonly onToggle: (key: 'anchorHighlight' | 'focusSpotlight', value: boolean) => void;
}

/**
 * Toggle buttons for saccade anchor highlights and paragraph focus spotlight.
 */
export function FeatureToggles({ preferences, onToggle }: FeatureTogglesProps) {
  return (
    <div className={styles.toggleRow}>
      <button
        type="button"
        aria-pressed={preferences.anchorHighlight}
        className={joinClasses(
          styles.toggleButton,
          preferences.anchorHighlight && styles.toggleButtonActive,
        )}
        onClick={() => {
          onToggle('anchorHighlight', !preferences.anchorHighlight);
        }}
      >
        Anchor Highlights: {preferences.anchorHighlight ? 'On' : 'Off'}
      </button>
      <button
        type="button"
        aria-pressed={preferences.focusSpotlight}
        className={joinClasses(
          styles.toggleButton,
          preferences.focusSpotlight && styles.toggleButtonActive,
        )}
        onClick={() => {
          onToggle('focusSpotlight', !preferences.focusSpotlight);
        }}
      >
        Focus Spotlight: {preferences.focusSpotlight ? 'On' : 'Off'}
      </button>
    </div>
  );
}
