import type { KeyboardEvent } from 'react';
import type { ReadingMode, SensoryPreferences } from '../../types/experience';
import { joinClasses } from '../../utils/classNames';
import { EditorialView } from './EditorialView';
import { KineticStreamView } from './KineticStreamView';
import styles from './ReadingStage.module.css';

interface ReadingStageProps {
  readonly mode: ReadingMode;
  readonly text: string;
  readonly preferences: SensoryPreferences;
  readonly isZenMode: boolean;
  readonly onChangeMode: (nextMode: ReadingMode) => void;
  readonly onToggleZenMode: () => void;
}

const PRESENTATION_TABS: ReadonlyArray<{ id: string; modeKey: ReadingMode; label: string }> = [
  { id: 'tab-editorial', modeKey: 'editorial', label: 'Editorial View' },
  { id: 'tab-kinetic', modeKey: 'kinetic', label: 'Kinetic Stream' },
];

function TabButtonItem({
  id,
  label,
  selected,
  onKeyDown,
  onSelect,
}: {
  readonly id: string;
  readonly label: string;
  readonly selected: boolean;
  readonly onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
  readonly onSelect: () => void;
}) {
  return (
    <button
      id={id}
      type="button"
      role="tab"
      aria-selected={selected}
      aria-controls="panel-reading-canvas"
      className={joinClasses(styles.tabButton, selected && styles.tabButtonActive)}
      onKeyDown={onKeyDown}
      onClick={onSelect}
    >
      {label}
    </button>
  );
}

function ModeTabs({
  mode,
  onChangeMode,
}: {
  readonly mode: ReadingMode;
  readonly onChangeMode: (nextMode: ReadingMode) => void;
}) {
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      onChangeMode(mode === 'editorial' ? 'kinetic' : 'editorial');
    }
  };
  return (
    <div className={styles.tabList} role="tablist" aria-label="Reading presentation mode">
      {PRESENTATION_TABS.map((tab) => (
        <TabButtonItem
          key={tab.id}
          id={tab.id}
          label={tab.label}
          selected={mode === tab.modeKey}
          onKeyDown={handleKeyDown}
          onSelect={() => {
            onChangeMode(tab.modeKey);
          }}
        />
      ))}
    </div>
  );
}

function StageControlsBar(props: {
  readonly mode: ReadingMode;
  readonly isZenMode: boolean;
  readonly onChangeMode: (nextMode: ReadingMode) => void;
  readonly onToggleZenMode: () => void;
}) {
  return (
    <div className={styles.headerControls}>
      <ModeTabs mode={props.mode} onChangeMode={props.onChangeMode} />
      <button
        type="button"
        aria-pressed={props.isZenMode}
        className={joinClasses(styles.zenButton, props.isZenMode && styles.zenButtonActive)}
        onClick={props.onToggleZenMode}
      >
        {props.isZenMode ? 'Show Studio' : 'Zen Canvas'}
      </button>
    </div>
  );
}

function StageTabPanel({
  mode,
  text,
  preferences,
}: Pick<ReadingStageProps, 'mode' | 'text' | 'preferences'>) {
  return (
    <div
      id="panel-reading-canvas"
      role="tabpanel"
      aria-labelledby={mode === 'editorial' ? 'tab-editorial' : 'tab-kinetic'}
    >
      {mode === 'editorial' ? (
        <EditorialView
          text={text}
          anchorHighlight={preferences.anchorHighlight}
          focusSpotlight={preferences.focusSpotlight}
        />
      ) : (
        <KineticStreamView
          text={text}
          wordsPerMinute={preferences.wordsPerMinute}
          chunkSize={preferences.chunkSize}
          anchorHighlight={preferences.anchorHighlight}
          isActive
        />
      )}
    </div>
  );
}

/**
 * Primary reading canvas switching cleanly between Editorial, Kinetic Stream, and Zen modes.
 */
export function ReadingStage(props: ReadingStageProps) {
  return (
    <section className={styles.stageCard} aria-labelledby="reading-stage-heading">
      <div className={styles.stageHeader}>
        <h2 id="reading-stage-heading" className={styles.heading}>
          Adaptive Reading Canvas
        </h2>
        <StageControlsBar
          mode={props.mode}
          isZenMode={props.isZenMode}
          onChangeMode={props.onChangeMode}
          onToggleZenMode={props.onToggleZenMode}
        />
      </div>
      <StageTabPanel mode={props.mode} text={props.text} preferences={props.preferences} />
    </section>
  );
}
