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

function useSourceHandlers(
  onChangeText: (t: string) => void,
  onAnnounce: (m: string) => void,
  setImportError: (err: string | null) => void,
) {
  const onImported = (t: string, name: string) => {
    onChangeText(t);
    onAnnounce(`Loaded text from ${name}.`);
  };
  const onChange = (t: string) => {
    setImportError(null);
    onChangeText(t);
  };
  const onClear = () => {
    onChange('');
    onAnnounce('Cleared reading document text.');
  };
  return { onImported, onChange, onClear };
}

function SourceError({ message }: { readonly message: string | null }) {
  return message ? (
    <p className={styles.errorBox} role="alert">
      {message}
    </p>
  ) : null;
}

/**
 * Allows switching curated passages, editing text directly, or safely importing .txt/.md files.
 */
export function TextSourcePanel(props: TextSourcePanelProps) {
  const [importError, setImportError] = useState<string | null>(null);
  const h = useSourceHandlers(props.onChangeText, props.onAnnounce, setImportError);
  return (
    <section className={styles.panel} aria-labelledby="source-panel-heading">
      <div className={styles.headerRow}>
        <h2 id="source-panel-heading" className={styles.heading}>
          Reading Source
        </h2>
      </div>
      <PassageControls
        activePassageId={props.activePassageId}
        onSelectPassage={props.onSelectPassage}
        onImportError={setImportError}
        onImportedText={h.onImported}
      />
      <SourceError message={importError} />
      <DocumentTextarea text={props.text} onChangeText={h.onChange} onClear={h.onClear} />
    </section>
  );
}
