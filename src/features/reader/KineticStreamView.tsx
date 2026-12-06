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
  return (
    <>
      {segmentParagraphWords(chunk).map((seg, index) => (
        <Fragment key={`${String(index)}-${seg.prefix}`}>
          <strong className={styles.anchorPrefix}>{seg.prefix}</strong>
          {seg.suffix}
          {seg.trailingSpace}
        </Fragment>
      ))}
    </>
  );
}

function ProgressMeta(props: {
  readonly cursorIndex: number;
  readonly totalWords: number;
  readonly wordsPerMinute: number;
  readonly chunkSize: number;
}) {
  return (
    <div className={styles.metaRow}>
      <span>
        Word {props.totalWords === 0 ? 0 : props.cursorIndex + 1} of {props.totalWords}
      </span>
      <span>
        {props.wordsPerMinute} WPM · {props.chunkSize} {props.chunkSize === 1 ? 'word' : 'words'}
        /beat
      </span>
    </div>
  );
}

function StreamProgress(props: {
  readonly progressPercent: number;
  readonly cursorIndex: number;
  readonly totalWords: number;
  readonly wordsPerMinute: number;
  readonly chunkSize: number;
}) {
  return (
    <div className={styles.progressRow}>
      <progress
        className={styles.progressBar}
        value={props.progressPercent}
        max={100}
        aria-label="Kinetic stream reading progress"
      />
      <ProgressMeta {...props} />
    </div>
  );
}

function PlayPauseButton({
  isPlaying,
  disabled,
  onClick,
}: {
  readonly isPlaying: boolean;
  readonly disabled: boolean;
  readonly onClick: () => void;
}) {
  return (
    <button type="button" className={styles.primaryButton} onClick={onClick} disabled={disabled}>
      {isPlaying ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
      <span>{isPlaying ? 'Pause Stream' : 'Start Stream'}</span>
    </button>
  );
}

function BackButton({
  disabled,
  onClick,
}: {
  readonly disabled: boolean;
  readonly onClick: () => void;
}) {
  return (
    <button type="button" className={styles.secondaryButton} onClick={onClick} disabled={disabled}>
      <StepBackIcon size={16} />
      <span>Back</span>
    </button>
  );
}

function NextButton({
  disabled,
  onClick,
}: {
  readonly disabled: boolean;
  readonly onClick: () => void;
}) {
  return (
    <button type="button" className={styles.secondaryButton} onClick={onClick} disabled={disabled}>
      <span>Next</span>
      <StepForwardIcon size={16} />
    </button>
  );
}

function ResetButton({
  disabled,
  onClick,
}: {
  readonly disabled: boolean;
  readonly onClick: () => void;
}) {
  return (
    <button type="button" className={styles.secondaryButton} onClick={onClick} disabled={disabled}>
      Reset
    </button>
  );
}

function StreamControls({
  player,
  chunkSize,
}: {
  readonly player: ReturnType<typeof useKineticPlayer>;
  readonly chunkSize: number;
}) {
  const atEnd = player.cursorIndex + chunkSize >= player.totalWords;
  const empty = player.totalWords === 0;
  return (
    <div className={styles.controls}>
      <BackButton disabled={empty || player.cursorIndex === 0} onClick={player.stepBackward} />
      <PlayPauseButton isPlaying={player.isPlaying} disabled={empty} onClick={player.togglePlay} />
      <NextButton disabled={empty || atEnd} onClick={player.stepForward} />
      <ResetButton disabled={empty} onClick={player.reset} />
    </div>
  );
}

/**
 * Guided paced word-chunk reader for sustained single-point visual focus.
 */
export function KineticStreamView(props: KineticStreamViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const player = useKineticPlayer(props);
  return (
    <div className={styles.streamCard}>
      <div className={styles.stage} aria-live="off">
        <p className={styles.wordDisplay}>
          <StreamWordContent chunk={player.currentChunk} anchorHighlight={props.anchorHighlight} />
        </p>
      </div>
      <StreamProgress
        progressPercent={player.progressPercent}
        cursorIndex={player.cursorIndex}
        totalWords={player.totalWords}
        wordsPerMinute={props.wordsPerMinute}
        chunkSize={props.chunkSize}
      />
      <StreamControls player={player} chunkSize={props.chunkSize} />
      {prefersReducedMotion ? (
        <p className={styles.motionNotice}>
          Reduced-motion preference detected: transitions disabled for calm step pacing.
        </p>
      ) : null}
    </div>
  );
}
