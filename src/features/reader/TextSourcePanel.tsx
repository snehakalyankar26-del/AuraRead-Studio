import { useId, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { CURATED_PASSAGES } from '../../constants/passages';
import { CUSTOM_PASSAGE_ID, VALIDATION_LIMITS } from '../../constants/validationLimits';
import { readSafeTextFile } from '../../utils/fileImport';
import styles from './TextSourcePanel.module.css';

interface TextSourcePanelProps {
  readonly activePassageId: string;
  readonly text: string;
  readonly onSelectPassage: (passageId: string) => void;
  readonly onChangeText: (nextText: string) => void;
  readonly onAnnounce: (message: string) => void;
}

/**
 * Allows switching curated passages, editing text directly, or safely importing .txt/.md files.
 */
export function TextSourcePanel({
  activePassageId,
  text,
  onSelectPassage,
  onChangeText,
  onAnnounce,
}: TextSourcePanelProps) {
  const selectId = useId();
  const textareaId = useId();
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const handlePassageChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    setImportError(null);
    onSelectPassage(event.target.value);
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    const result = await readSafeTextFile(file);
    if (result.errorMessage || result.text === null) {
      setImportError(result.errorMessage ?? 'Unable to import file.');
      return;
    }
    setImportError(null);
    onChangeText(result.text);
    onAnnounce(`Loaded text from ${file.name}.`);
  };

  return (
    <section className={styles.panel} aria-labelledby="source-panel-heading">
      <div className={styles.headerRow}>
        <h2 id="source-panel-heading" className={styles.heading}>
          Reading Source
        </h2>
      </div>
      <div className={styles.controlsRow}>
        <div className={styles.fieldGroup}>
          <label className={styles.label} htmlFor={selectId}>
            Curated Passage
          </label>
          <select
            id={selectId}
            className={styles.select}
            value={activePassageId}
            onChange={handlePassageChange}
          >
            {CURATED_PASSAGES.map((passage) => (
              <option key={passage.id} value={passage.id}>
                {passage.title} ({passage.category})
              </option>
            ))}
            <option value={CUSTOM_PASSAGE_ID}>Custom Pasted or Imported Text</option>
          </select>
        </div>

        <div className={styles.fileWrapper}>
          <button
            type="button"
            className={styles.fileButton}
            onClick={() => fileInputRef.current?.click()}
          >
            Import .txt / .md
          </button>
          <input
            ref={fileInputRef}
            id={fileInputId}
            type="file"
            accept=".txt,.md,text/plain,text/markdown"
            className={styles.hiddenInput}
            aria-label="Import plain text or Markdown file"
            onChange={(event) => {
              void handleFileChange(event);
            }}
          />
        </div>
      </div>

      <div className={styles.fieldGroup}>
        <label className={styles.label} htmlFor={textareaId}>
          Document Text
        </label>
        <textarea
          id={textareaId}
          className={styles.textarea}
          value={text}
          maxLength={VALIDATION_LIMITS.MAX_DOCUMENT_LENGTH}
          onChange={(event) => {
            setImportError(null);
            onChangeText(event.target.value);
          }}
          placeholder="Paste an article, study notes, or documentation here..."
        />
      </div>

      {importError ? (
        <p className={styles.errorBox} role="alert">
          {importError}
        </p>
      ) : null}

      <div className={styles.footerRow}>
        <p className={styles.helperText}>
          {text.length.toLocaleString()} / {VALIDATION_LIMITS.MAX_DOCUMENT_LENGTH.toLocaleString()}{' '}
          characters (processed locally)
        </p>
        <button
          type="button"
          className={styles.clearButton}
          onClick={() => {
            setImportError(null);
            onChangeText('');
            onAnnounce('Cleared reading document text.');
          }}
        >
          Clear Text
        </button>
      </div>
    </section>
  );
}
