import { useId, useRef } from 'react';
import type { ChangeEvent } from 'react';
import { CURATED_PASSAGES } from '../../constants/passages';
import { CUSTOM_PASSAGE_ID, VALIDATION_LIMITS } from '../../constants/validationLimits';
import { readSafeTextFile } from '../../utils/fileImport';
import styles from './TextSourcePanel.module.css';

interface PassageControlsProps {
  readonly activePassageId: string;
  readonly onSelectPassage: (passageId: string) => void;
  readonly onImportedText: (text: string, fileName: string) => void;
  readonly onImportError: (error: string | null) => void;
}

/**
 * Curated passage dropdown and validated .txt / .md local file uploader.
 */
export function PassageControls({
  activePassageId,
  onSelectPassage,
  onImportedText,
  onImportError,
}: PassageControlsProps) {
  const selectId = useId();
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    const result = await readSafeTextFile(file);
    if (result.errorMessage || result.text === null) {
      onImportError(result.errorMessage ?? 'Unable to import file.');
      return;
    }
    onImportError(null);
    onImportedText(result.text, file.name);
  };

  return (
    <div className={styles.controlsRow}>
      <div className={styles.fieldGroup}>
        <label className={styles.label} htmlFor={selectId}>
          Curated Passage
        </label>
        <select
          id={selectId}
          className={styles.select}
          value={activePassageId}
          onChange={(event) => {
            onImportError(null);
            onSelectPassage(event.target.value);
          }}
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
  );
}

interface DocumentTextareaProps {
  readonly text: string;
  readonly onChangeText: (nextText: string) => void;
  readonly onClear: () => void;
}

/**
 * Editable document textarea with character budget counter and clear button.
 */
export function DocumentTextarea({ text, onChangeText, onClear }: DocumentTextareaProps) {
  const textareaId = useId();
  return (
    <>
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
            onChangeText(event.target.value);
          }}
          placeholder="Paste an article, study notes, or documentation here..."
        />
      </div>
      <div className={styles.footerRow}>
        <p className={styles.helperText}>
          {text.length.toLocaleString()} / {VALIDATION_LIMITS.MAX_DOCUMENT_LENGTH.toLocaleString()}{' '}
          characters (processed locally)
        </p>
        <button type="button" className={styles.clearButton} onClick={onClear}>
          Clear Text
        </button>
      </div>
    </>
  );
}
