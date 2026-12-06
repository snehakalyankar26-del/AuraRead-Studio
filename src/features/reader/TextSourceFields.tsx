import { useId, useRef } from 'react';
import type { ChangeEvent } from 'react';
import { CURATED_PASSAGES } from '../../constants/passages';
import { CUSTOM_PASSAGE_ID, VALIDATION_LIMITS } from '../../constants/validationLimits';
import { readSafeTextFile } from '../../utils/fileImport';
import styles from './TextSourcePanel.module.css';

function PassageOptionList() {
  return (
    <>
      {CURATED_PASSAGES.map((passage) => (
        <option key={passage.id} value={passage.id}>
          {passage.title} ({passage.category})
        </option>
      ))}
      <option value={CUSTOM_PASSAGE_ID}>Custom Pasted or Imported Text</option>
    </>
  );
}

function PassageDropdown({
  activePassageId,
  onChange,
}: {
  readonly activePassageId: string;
  readonly onChange: (passageId: string) => void;
}) {
  const selectId = useId();
  return (
    <div className={styles.fieldGroup}>
      <label className={styles.label} htmlFor={selectId}>
        Curated Passage
      </label>
      <select
        id={selectId}
        className={styles.select}
        value={activePassageId}
        onChange={(e) => {
          onChange(e.target.value);
        }}
      >
        <PassageOptionList />
      </select>
    </div>
  );
}

async function importSelectedDocument(
  file: File | undefined,
  onImportedText: (t: string, n: string) => void,
  onImportError: (e: string | null) => void,
): Promise<void> {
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
}

function HiddenTextInput({
  inputRef,
  onChange,
}: {
  readonly inputRef: React.RefObject<HTMLInputElement | null>;
  readonly onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}) {
  const id = useId();
  return (
    <input
      ref={inputRef}
      id={id}
      type="file"
      accept=".txt,.md,text/plain,text/markdown"
      className={styles.hiddenInput}
      aria-label="Import plain text or Markdown file"
      onChange={onChange}
    />
  );
}

function useFilePicker(
  onImportedText: (t: string, n: string) => void,
  onImportError: (e: string | null) => void,
) {
  const ref = useRef<HTMLInputElement | null>(null);
  const onFile = (e: ChangeEvent<HTMLInputElement>): void => {
    const f = e.target.files?.[0];
    e.target.value = '';
    void importSelectedDocument(f, onImportedText, onImportError);
  };
  return { ref, onFile };
}

function FileImportButton({
  onImportedText,
  onImportError,
}: {
  readonly onImportedText: (t: string, n: string) => void;
  readonly onImportError: (e: string | null) => void;
}) {
  const { ref, onFile } = useFilePicker(onImportedText, onImportError);
  return (
    <div className={styles.fileWrapper}>
      <button type="button" className={styles.fileButton} onClick={() => ref.current?.click()}>
        Import .txt / .md
      </button>
      <HiddenTextInput inputRef={ref} onChange={onFile} />
    </div>
  );
}

/**
 * Curated passage dropdown and validated .txt / .md local file uploader.
 */
export function PassageControls(props: {
  readonly activePassageId: string;
  readonly onSelectPassage: (id: string) => void;
  readonly onImportedText: (t: string, n: string) => void;
  readonly onImportError: (e: string | null) => void;
}) {
  return (
    <div className={styles.controlsRow}>
      <PassageDropdown
        activePassageId={props.activePassageId}
        onChange={(id) => {
          props.onImportError(null);
          props.onSelectPassage(id);
        }}
      />
      <FileImportButton onImportedText={props.onImportedText} onImportError={props.onImportError} />
    </div>
  );
}

function TextareaFooter({
  length,
  onClear,
}: {
  readonly length: number;
  readonly onClear: () => void;
}) {
  return (
    <div className={styles.footerRow}>
      <p className={styles.helperText}>
        {length.toLocaleString()} / {VALIDATION_LIMITS.MAX_DOCUMENT_LENGTH.toLocaleString()}{' '}
        characters (processed locally)
      </p>
      <button type="button" className={styles.clearButton} onClick={onClear}>
        Clear Text
      </button>
    </div>
  );
}

/**
 * Editable document textarea with character budget counter and clear button.
 */
export function DocumentTextarea(props: {
  readonly text: string;
  readonly onChangeText: (nextText: string) => void;
  readonly onClear: () => void;
}) {
  const id = useId();
  return (
    <>
      <div className={styles.fieldGroup}>
        <label className={styles.label} htmlFor={id}>
          Document Text
        </label>
        <textarea
          id={id}
          className={styles.textarea}
          value={props.text}
          maxLength={VALIDATION_LIMITS.MAX_DOCUMENT_LENGTH}
          onChange={(e) => {
            props.onChangeText(e.target.value);
          }}
          placeholder="Paste an article, study notes, or documentation here..."
        />
      </div>
      <TextareaFooter length={props.text.length} onClear={props.onClear} />
    </>
  );
}
