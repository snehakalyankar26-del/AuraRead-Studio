import { useRef } from 'react';
import type { ChangeEvent } from 'react';
import { VALIDATION_LIMITS } from '../../constants/validationLimits';
import type { SensoryProfileId } from '../../types/experience';
import { sanitizeFileName } from '../../utils/sanitizeText';
import styles from './SensoryControlPanel.module.css';

interface PresetPortabilityBarProps {
  readonly profileId: SensoryProfileId;
  readonly importError: string | null;
  readonly onSetImportError: (error: string | null) => void;
  readonly onReset: () => void;
  readonly onExportJson: () => string;
  readonly onImportJson: (rawJson: string) => string | null;
  readonly onAnnounce: (message: string) => void;
}

function triggerJsonDownload(json: string, profileId: SensoryProfileId): void {
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${sanitizeFileName(profileId)}-profile.json`;
  link.click();
  URL.revokeObjectURL(url);
}

async function processPresetFile(
  file: File,
  onImportJson: (raw: string) => string | null,
): Promise<string | null> {
  if (file.size > VALIDATION_LIMITS.MAX_PRESET_JSON_BYTES) {
    return 'Preset JSON exceeds 16 KB limit.';
  }
  try {
    return onImportJson(await file.text());
  } catch {
    return 'Unable to read preset file.';
  }
}

function PortabilityButtons(props: {
  readonly onExport: () => void;
  readonly onTriggerImport: () => void;
  readonly onReset: () => void;
}) {
  return (
    <div className={styles.portabilityRow}>
      <button type="button" className={styles.actionButton} onClick={props.onExport}>
        Export Preset JSON
      </button>
      <button type="button" className={styles.actionButton} onClick={props.onTriggerImport}>
        Import Preset JSON
      </button>
      <button type="button" className={styles.actionButton} onClick={props.onReset}>
        Reset Defaults
      </button>
    </div>
  );
}

function usePortabilityActions(props: PresetPortabilityBarProps) {
  const ref = useRef<HTMLInputElement | null>(null);
  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      void processPresetFile(file, props.onImportJson).then(props.onSetImportError);
    }
  };
  const onExport = () => {
    triggerJsonDownload(props.onExportJson(), props.profileId);
    props.onAnnounce('Exported sensory profile JSON.');
  };
  const onReset = () => {
    props.onSetImportError(null);
    props.onReset();
  };
  return { ref, onFile, onExport, onReset };
}

function PresetFileInput({
  inputRef,
  onChange,
}: {
  readonly inputRef: React.RefObject<HTMLInputElement | null>;
  readonly onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <input
      ref={inputRef}
      type="file"
      accept=".json,application/json"
      className={styles.hiddenInput}
      aria-label="Import sensory profile JSON"
      onChange={onChange}
    />
  );
}

/**
 * Actions to export, validate-import, or reset portable JSON sensory profiles.
 */
export function PresetPortabilityBar(props: PresetPortabilityBarProps) {
  const { ref, onFile, onExport, onReset } = usePortabilityActions(props);
  return (
    <>
      {props.importError ? (
        <p className={styles.errorText} role="alert">
          {props.importError}
        </p>
      ) : null}
      <PortabilityButtons
        onExport={onExport}
        onTriggerImport={() => ref.current?.click()}
        onReset={onReset}
      />
      <PresetFileInput inputRef={ref} onChange={onFile} />
    </>
  );
}
