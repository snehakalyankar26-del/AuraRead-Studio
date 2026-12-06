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

/**
 * Actions to export, validate-import, or reset portable JSON sensory profiles.
 */
export function PresetPortabilityBar({
  profileId,
  importError,
  onSetImportError,
  onReset,
  onExportJson,
  onImportJson,
  onAnnounce,
}: PresetPortabilityBarProps) {
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const handleExport = (): void => {
    const json = onExportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${sanitizeFileName(profileId)}-profile.json`;
    link.click();
    URL.revokeObjectURL(url);
    onAnnounce('Exported sensory profile JSON.');
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    if (file.size > VALIDATION_LIMITS.MAX_PRESET_JSON_BYTES) {
      onSetImportError('Preset JSON exceeds 16 KB limit.');
      return;
    }
    try {
      const content = await file.text();
      onSetImportError(onImportJson(content));
    } catch {
      onSetImportError('Unable to read preset file.');
    }
  };

  return (
    <>
      {importError ? (
        <p className={styles.errorText} role="alert">
          {importError}
        </p>
      ) : null}

      <div className={styles.portabilityRow}>
        <button type="button" className={styles.actionButton} onClick={handleExport}>
          Export Preset JSON
        </button>
        <button
          type="button"
          className={styles.actionButton}
          onClick={() => {
            importInputRef.current?.click();
          }}
        >
          Import Preset JSON
        </button>
        <input
          ref={importInputRef}
          type="file"
          accept=".json,application/json"
          className={styles.hiddenInput}
          aria-label="Import sensory profile JSON"
          onChange={(event) => {
            void handleImportFile(event);
          }}
        />
        <button
          type="button"
          className={styles.actionButton}
          onClick={() => {
            onSetImportError(null);
            onReset();
          }}
        >
          Reset Defaults
        </button>
      </div>
    </>
  );
}
