import { Fragment } from 'react';
import { PauseIcon, PlayIcon, StepBackIcon, StepForwardIcon } from '../../components/Icons';
import { useKineticPlayer } from '../../hooks/useKineticPlayer';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { segmentParagraphWords } from '../../utils/bionicFormat';
import styles from './KineticStreamView.module.css';

interface KineticStreamViewProps {
  readonly text: string;
  readonly wordsPerMinute: number;
  readonly chunkSize: number;
  readonly anchorHighlight: boolean;
  readonly isActive: boolean;
}

function StreamWordContent({
  chunk,
  anchorHighlight,
}: {
  readonly chunk: string;
  readonly anchorHighlight: boolean;
}) {
  if (!chunk) {
    return <>Load text to begin</>;
  }
  if (!anchorHighlight) {
    return <>{chunk}</>;
  }
  const segments = segmentParagraphWords(chunk);
  return (
    <>
      {segments.map((segment, index) => (
        <Fragment key={`${String(index)}-${segment.prefix}`}>
          <strong className={styles.anchorPrefix}>{segment.prefix}</strong>
          {segment.suffix}
          {segment.trailingSpace}
        </Fragment>
      ))}
    </>
  );
}

interface StreamControlsProps {
  readonly player: ReturnType<typeof useKineticPlayer>;
  readonly chunkSize: number;
}

function StreamControls({ player, chunkSize }: StreamControlsProps) {
  return (
    <div className={styles.controls}>
      <button
        type="button"
        className={styles.secondaryButton}
        onClick={player.stepBackward}
        disabled={player.totalWords === 0 || player.cursorIndex === 0}
      >
        <StepBackIcon size={16} />
        <span>Back</span>
      </button>
      <button
        type="button"
        className={styles.primaryButton}
        onClick={player.togglePlay}
        disabled={player.totalWords === 0}
      >
        {player.isPlaying ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
        <span>{player.isPlaying ? 'Pause Stream' : 'Start Stream'}</span>
      </button>
      <button
        type="button"
        className={styles.secondaryButton}
        onClick={player.stepForward}
        disabled={player.totalWords === 0 || player.cursorIndex + chunkSize >= player.totalWords}
      >
        <span>Next</span>
        <StepForwardIcon size={16} />
      </button>
      <button
        type="button"
        className={styles.secondaryButton}
        onClick={player.reset}
        disabled={player.totalWords === 0}
      >
        Reset
      </button>
    </div>
  );
}

/**
 * Guided paced word-chunk reader for sustained single-point visual focus.
 */
export function KineticStreamView({
  text,
  wordsPerMinute,
  chunkSize,
  anchorHighlight,
  isActive,
}: KineticStreamViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const player = useKineticPlayer({ text, wordsPerMinute, chunkSize, isActive });

  return (
    <div className={styles.streamCard}>
      <div className={styles.stage} aria-live="off">
        <p className={styles.wordDisplay}>
          <StreamWordContent chunk={player.currentChunk} anchorHighlight={anchorHighlight} />
        </p>
      </div>
      <div className={styles.progressRow}>
        <progress
          className={styles.progressBar}
          value={player.progressPercent}
          max={100}
          aria-label="Kinetic stream reading progress"
        />
        <div className={styles.metaRow}>
          <span>
            Word {player.totalWords === 0 ? 0 : player.cursorIndex + 1} of {player.totalWords}
          </span>
          <span>
            {wordsPerMinute} WPM · {chunkSize} {chunkSize === 1 ? 'word' : 'words'}/beat
          </span>
        </div>
      </div>
      <StreamControls player={player} chunkSize={chunkSize} />
      {prefersReducedMotion ? (
        <p className={styles.motionNotice}>
          Reduced-motion preference detected: transitions disabled for calm step pacing.
        </p>
      ) : null}
    </div>
  );
}
