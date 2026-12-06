import { useId, useState } from 'react';
import { FONT_LABELS, SENSORY_PRESETS, THEME_LABELS } from '../../constants/sensoryPresets';
import type {
  FontFamilyOption,
  SensoryPreferences,
  SensoryProfileId,
  ThemeMode,
} from '../../types/experience';
import { joinClasses } from '../../utils/classNames';
import { PresetPortabilityBar } from './PresetPortabilityBar';
import styles from './SensoryControlPanel.module.css';
import { TypographySliders } from './TypographySliders';

interface SensoryControlPanelProps {
  readonly preferences: SensoryPreferences;
  readonly onApplyPreset: (presetId: Exclude<SensoryProfileId, 'custom'>) => void;
  readonly onUpdatePreference: <K extends keyof Omit<SensoryPreferences, 'profileId'>>(
    key: K,
    value: SensoryPreferences[K],
  ) => void;
  readonly onReset: () => void;
  readonly onExportJson: () => string;
  readonly onImportJson: (rawJson: string) => string | null;
  readonly onAnnounce: (message: string) => void;
}

/**
 * Interactive control deck for neuro-inclusive sensory profiles, typography, and portability.
 */
export function SensoryControlPanel({
  preferences,
  onApplyPreset,
  onUpdatePreference,
  onReset,
  onExportJson,
  onImportJson,
  onAnnounce,
}: SensoryControlPanelProps) {
  const themeSelectId = useId();
  const fontSelectId = useId();
  const [importError, setImportError] = useState<string | null>(null);

  return (
    <section className={styles.panel} aria-labelledby="sensory-panel-heading">
      <h2 id="sensory-panel-heading" className={styles.heading}>
        Sensory &amp; Typography Studio
      </h2>

      <div>
        <h3 className={styles.subheading}>Neuro-Inclusive Profiles</h3>
        <div className={styles.presetGrid}>
          {SENSORY_PRESETS.map((preset) => {
            const active = preferences.profileId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                className={joinClasses(styles.presetButton, active && styles.presetButtonActive)}
                onClick={() => {
                  setImportError(null);
                  onApplyPreset(preset.id);
                }}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.selectGrid}>
        <div className={styles.fieldGroup}>
          <label className={styles.label} htmlFor={themeSelectId}>
            Color Surface
          </label>
          <select
            id={themeSelectId}
            className={styles.select}
            value={preferences.theme}
            onChange={(event) => {
              onUpdatePreference('theme', event.target.value as ThemeMode);
            }}
          >
            {(Object.keys(THEME_LABELS) as ThemeMode[]).map((themeKey) => (
              <option key={themeKey} value={themeKey}>
                {THEME_LABELS[themeKey]}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.fieldGroup}>
          <label className={styles.label} htmlFor={fontSelectId}>
            Typeface
          </label>
          <select
            id={fontSelectId}
            className={styles.select}
            value={preferences.fontFamily}
            onChange={(event) => {
              onUpdatePreference('fontFamily', event.target.value as FontFamilyOption);
            }}
          >
            {(Object.keys(FONT_LABELS) as FontFamilyOption[]).map((fontKey) => (
              <option key={fontKey} value={fontKey}>
                {FONT_LABELS[fontKey]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <TypographySliders preferences={preferences} onUpdatePreference={onUpdatePreference} />

      <div className={styles.toggleRow}>
        <button
          type="button"
          aria-pressed={preferences.anchorHighlight}
          className={joinClasses(
            styles.toggleButton,
            preferences.anchorHighlight && styles.toggleButtonActive,
          )}
          onClick={() => {
            onUpdatePreference('anchorHighlight', !preferences.anchorHighlight);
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
            onUpdatePreference('focusSpotlight', !preferences.focusSpotlight);
          }}
        >
          Focus Spotlight: {preferences.focusSpotlight ? 'On' : 'Off'}
        </button>
      </div>

      <PresetPortabilityBar
        profileId={preferences.profileId}
        importError={importError}
        onSetImportError={setImportError}
        onReset={onReset}
        onExportJson={onExportJson}
        onImportJson={onImportJson}
        onAnnounce={onAnnounce}
      />
    </section>
  );
}
