import { useState } from 'react';
import type { SensoryPreferences, SensoryProfileId } from '../../types/experience';
import { PresetPortabilityBar } from './PresetPortabilityBar';
import styles from './SensoryControlPanel.module.css';
import { FeatureToggles, ProfileGrid, SurfaceAndFontSelects } from './SensorySubControls';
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
  const [importError, setImportError] = useState<string | null>(null);

  return (
    <section className={styles.panel} aria-labelledby="sensory-panel-heading">
      <h2 id="sensory-panel-heading" className={styles.heading}>
        Sensory &amp; Typography Studio
      </h2>

      <ProfileGrid
        activeProfileId={preferences.profileId}
        onSelectProfile={(presetId) => {
          setImportError(null);
          onApplyPreset(presetId);
        }}
      />

      <SurfaceAndFontSelects
        theme={preferences.theme}
        fontFamily={preferences.fontFamily}
        onChangeTheme={(theme) => {
          onUpdatePreference('theme', theme);
        }}
        onChangeFont={(font) => {
          onUpdatePreference('fontFamily', font);
        }}
      />

      <TypographySliders preferences={preferences} onUpdatePreference={onUpdatePreference} />

      <FeatureToggles preferences={preferences} onToggle={onUpdatePreference} />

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
