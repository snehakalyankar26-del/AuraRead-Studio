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
  readonly onChangeMode: (nextMode: ReadingMode) => void;
}

/**
 * Primary reading canvas switching cleanly between Editorial and Kinetic Stream modes.
 */
export function ReadingStage({ mode, text, preferences, onChangeMode }: ReadingStageProps) {
  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      onChangeMode(mode === 'editorial' ? 'kinetic' : 'editorial');
    }
  };

  return (
    <section className={styles.stageCard} aria-labelledby="reading-stage-heading">
      <div className={styles.stageHeader}>
        <h2 id="reading-stage-heading" className={styles.heading}>
          Adaptive Reading Canvas
        </h2>
        <div className={styles.tabList} role="tablist" aria-label="Reading presentation mode">
          <button
            id="tab-editorial"
            type="button"
            role="tab"
            aria-selected={mode === 'editorial'}
            aria-controls="panel-reading-canvas"
            className={joinClasses(
              styles.tabButton,
              mode === 'editorial' && styles.tabButtonActive,
            )}
            onKeyDown={handleTabKeyDown}
            onClick={() => {
              onChangeMode('editorial');
            }}
          >
            Editorial View
          </button>
          <button
            id="tab-kinetic"
            type="button"
            role="tab"
            aria-selected={mode === 'kinetic'}
            aria-controls="panel-reading-canvas"
            className={joinClasses(styles.tabButton, mode === 'kinetic' && styles.tabButtonActive)}
            onKeyDown={handleTabKeyDown}
            onClick={() => {
              onChangeMode('kinetic');
            }}
          >
            Kinetic Stream
          </button>
        </div>
      </div>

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
    </section>
  );
}
