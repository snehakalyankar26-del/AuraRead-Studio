import { useState } from 'react';
import { DocumentTextarea, PassageControls } from './TextSourceFields';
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
  const [importError, setImportError] = useState<string | null>(null);

  return (
    <section className={styles.panel} aria-labelledby="source-panel-heading">
      <div className={styles.headerRow}>
        <h2 id="source-panel-heading" className={styles.heading}>
          Reading Source
        </h2>
      </div>

      <PassageControls
        activePassageId={activePassageId}
        onSelectPassage={onSelectPassage}
        onImportError={setImportError}
        onImportedText={(importedText, fileName) => {
          onChangeText(importedText);
          onAnnounce(`Loaded text from ${fileName}.`);
        }}
      />

      {importError ? (
        <p className={styles.errorBox} role="alert">
          {importError}
        </p>
      ) : null}

      <DocumentTextarea
        text={text}
        onChangeText={(nextText) => {
          setImportError(null);
          onChangeText(nextText);
        }}
        onClear={() => {
          setImportError(null);
          onChangeText('');
          onAnnounce('Cleared reading document text.');
        }}
      />
    </section>
  );
}
