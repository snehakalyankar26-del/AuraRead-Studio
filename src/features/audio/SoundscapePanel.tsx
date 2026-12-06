import { useId } from 'react';
import { SOUNDSCAPE_LABELS } from '../../constants/sensoryPresets';
import type { SoundscapeType } from '../../types/experience';
import { joinClasses } from '../../utils/classNames';
import styles from './SoundscapePanel.module.css';

interface SoundscapePanelProps {
  readonly soundscape: SoundscapeType;
  readonly volume: number;
  readonly audioUnavailable: boolean;
  readonly onSelectSoundscape: (nextType: SoundscapeType) => void;
  readonly onChangeVolume: (nextVolume: number) => void;
}

/**
 * Muted-by-default procedural Web Audio soundscape controls for distraction masking.
 */
export function SoundscapePanel({
  soundscape,
  volume,
  audioUnavailable,
  onSelectSoundscape,
  onChangeVolume,
}: SoundscapePanelProps) {
  const volumeId = useId();
  const options = Object.keys(SOUNDSCAPE_LABELS) as SoundscapeType[];

  return (
    <section className={styles.panel} aria-labelledby="soundscape-heading">
      <h2 id="soundscape-heading" className={styles.heading}>
        Procedural Soundscape
      </h2>
      <p className={styles.subtitle}>
        Synthesized locally in Web Audio with zero external streams. Muted by default.
      </p>

      <div className={styles.buttonGrid} role="group" aria-label="Ambient soundscape modes">
        {options.map((option) => {
          const active = soundscape === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              className={joinClasses(styles.soundButton, active && styles.soundButtonActive)}
              onClick={() => {
                onSelectSoundscape(option);
              }}
            >
              {SOUNDSCAPE_LABELS[option]}
            </button>
          );
        })}
      </div>

      <div className={styles.volumeRow}>
        <div className={styles.volumeHeader}>
          <label htmlFor={volumeId}>Ambient Volume</label>
          <span>{Math.round(volume * 100)}%</span>
        </div>
        <input
          id={volumeId}
          className={styles.rangeInput}
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(event) => {
            onChangeVolume(Number(event.target.value));
          }}
        />
      </div>

      {audioUnavailable ? (
        <p className={styles.notice} role="status">
          Web Audio synthesizer is unavailable in this environment. Visual reading remains fully
          active.
        </p>
      ) : null}
    </section>
  );
}
