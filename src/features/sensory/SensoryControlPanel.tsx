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

function DeckControls(props: SensoryControlPanelProps & { readonly onClearError: () => void }) {
  const { preferences, onUpdatePreference } = props;
  return (
    <>
      <ProfileGrid
        activeProfileId={preferences.profileId}
        onSelectProfile={(id) => {
          props.onClearError();
          props.onApplyPreset(id);
        }}
      />
      <SurfaceAndFontSelects
        theme={preferences.theme}
        fontFamily={preferences.fontFamily}
        onChangeTheme={(t) => {
          onUpdatePreference('theme', t);
        }}
        onChangeFont={(f) => {
          onUpdatePreference('fontFamily', f);
        }}
      />
      <TypographySliders preferences={preferences} onUpdatePreference={onUpdatePreference} />
      <FeatureToggles preferences={preferences} onToggle={onUpdatePreference} />
    </>
  );
}

/**
 * Interactive control deck for neuro-inclusive sensory profiles, typography, and portability.
 */
export function SensoryControlPanel(props: SensoryControlPanelProps) {
  const [importError, setImportError] = useState<string | null>(null);
  return (
    <section className={styles.panel} aria-labelledby="sensory-panel-heading">
      <h2 id="sensory-panel-heading" className={styles.heading}>
        Sensory &amp; Typography Studio
      </h2>
      <DeckControls
        {...props}
        onClearError={() => {
          setImportError(null);
        }}
      />
      <PresetPortabilityBar
        profileId={props.preferences.profileId}
        importError={importError}
        onSetImportError={setImportError}
        onReset={props.onReset}
        onExportJson={props.onExportJson}
        onImportJson={props.onImportJson}
        onAnnounce={props.onAnnounce}
      />
    </section>
  );
}
