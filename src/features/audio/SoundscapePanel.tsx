import { useId } from 'react';
import { SOUNDSCAPE_LABELS } from '../../constants/sensoryPresets';
import type { SoundscapeType } from '../../types/experience';
import { joinClasses } from '../../utils/classNames';
import styles from './SoundscapePanel.module.css';

interface SoundscapePanelProps {
  readonly soundscape: SoundscapeType;
  readonly volume: number;
  readonly audioUnavailable: boolean;
  readonly isSpeaking: boolean;
  readonly speechSupported: boolean;
  readonly onSelectSoundscape: (nextType: SoundscapeType) => void;
  readonly onChangeVolume: (nextVolume: number) => void;
  readonly onToggleSpeak: () => void;
}

function SoundscapeButtons({
  soundscape,
  onSelectSoundscape,
}: {
  readonly soundscape: SoundscapeType;
  readonly onSelectSoundscape: (nextType: SoundscapeType) => void;
}) {
  const options = Object.keys(SOUNDSCAPE_LABELS) as SoundscapeType[];
  return (
    <div className={styles.buttonGrid} role="group" aria-label="Ambient soundscape modes">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={soundscape === option}
          className={joinClasses(
            styles.soundButton,
            soundscape === option && styles.soundButtonActive,
          )}
          onClick={() => {
            onSelectSoundscape(option);
          }}
        >
          {SOUNDSCAPE_LABELS[option]}
        </button>
      ))}
    </div>
  );
}

function VolumeControl({
  volume,
  onChangeVolume,
}: {
  readonly volume: number;
  readonly onChangeVolume: (v: number) => void;
}) {
  const volumeId = useId();
  return (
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
        onChange={(e) => {
          onChangeVolume(Number(e.target.value));
        }}
      />
    </div>
  );
}

function VoiceReadAloudButton({
  isSpeaking,
  speechSupported,
  onToggleSpeak,
}: {
  readonly isSpeaking: boolean;
  readonly speechSupported: boolean;
  readonly onToggleSpeak: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={isSpeaking}
      disabled={!speechSupported}
      className={joinClasses(styles.voiceButton, isSpeaking && styles.voiceButtonActive)}
      onClick={onToggleSpeak}
    >
      {isSpeaking ? 'Stop Voice Read-Aloud' : 'Read Passage Aloud (On-Device)'}
    </button>
  );
}

/**
 * Muted-by-default procedural Web Audio soundscape and on-device voice narration controls.
 */
export function SoundscapePanel(props: SoundscapePanelProps) {
  return (
    <section className={styles.panel} aria-labelledby="soundscape-heading">
      <h2 id="soundscape-heading" className={styles.heading}>
        Audio &amp; Voice Studio
      </h2>
      <p className={styles.subtitle}>
        Synthesized locally via Web Audio &amp; Web Speech with zero external streams.
      </p>
      <SoundscapeButtons
        soundscape={props.soundscape}
        onSelectSoundscape={props.onSelectSoundscape}
      />
      <VolumeControl volume={props.volume} onChangeVolume={props.onChangeVolume} />
      <VoiceReadAloudButton
        isSpeaking={props.isSpeaking}
        speechSupported={props.speechSupported}
        onToggleSpeak={props.onToggleSpeak}
      />
      {props.audioUnavailable ? (
        <p className={styles.notice} role="status">
          Web Audio synthesizer is unavailable in this environment. Visual reading remains active.
        </p>
      ) : null}
    </section>
  );
}
