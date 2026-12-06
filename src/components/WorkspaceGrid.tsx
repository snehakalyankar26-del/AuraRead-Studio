import { SoundscapePanel } from '../features/audio/SoundscapePanel';
import { ReadingStage } from '../features/reader/ReadingStage';
import { TextSourcePanel } from '../features/reader/TextSourcePanel';
import { SensoryControlPanel } from '../features/sensory/SensoryControlPanel';
import type {
  ReadingMode,
  SensoryPreferences,
  SensoryProfileId,
  SoundscapeType,
} from '../types/experience';
import { joinClasses } from '../utils/classNames';
import styles from '../App.module.css';

export interface WorkspaceGridProps {
  readonly readingMode: ReadingMode;
  readonly isZenMode: boolean;
  readonly activePassageId: string;
  readonly documentText: string;
  readonly preferences: SensoryPreferences;
  readonly soundscape: SoundscapeType;
  readonly volume: number;
  readonly audioUnavailable: boolean;
  readonly isSpeaking: boolean;
  readonly speechSupported: boolean;
  readonly onChangeMode: (mode: ReadingMode) => void;
  readonly onToggleZenMode: () => void;
  readonly onSelectPassage: (id: string) => void;
  readonly onChangeText: (text: string) => void;
  readonly onApplyPreset: (id: Exclude<SensoryProfileId, 'custom'>) => void;
  readonly onUpdatePreference: <K extends keyof Omit<SensoryPreferences, 'profileId'>>(
    key: K,
    value: SensoryPreferences[K],
  ) => void;
  readonly onReset: () => void;
  readonly onExportJson: () => string;
  readonly onImportJson: (json: string) => string | null;
  readonly onSelectSoundscape: (type: SoundscapeType) => void;
  readonly onChangeVolume: (vol: number) => void;
  readonly onToggleSpeak: () => void;
  readonly onAnnounce: (msg: string) => void;
}

function PrimaryColumn(props: WorkspaceGridProps) {
  return (
    <div className={styles.column}>
      <ReadingStage
        mode={props.readingMode}
        text={props.documentText}
        preferences={props.preferences}
        isZenMode={props.isZenMode}
        onChangeMode={props.onChangeMode}
        onToggleZenMode={props.onToggleZenMode}
      />
      {props.isZenMode ? null : (
        <TextSourcePanel
          activePassageId={props.activePassageId}
          text={props.documentText}
          onSelectPassage={props.onSelectPassage}
          onChangeText={props.onChangeText}
          onAnnounce={props.onAnnounce}
        />
      )}
    </div>
  );
}

function ControlsColumn(props: WorkspaceGridProps) {
  return (
    <aside className={styles.column} aria-label="Sensory and audio customization">
      <SensoryControlPanel
        preferences={props.preferences}
        onApplyPreset={props.onApplyPreset}
        onUpdatePreference={props.onUpdatePreference}
        onReset={props.onReset}
        onExportJson={props.onExportJson}
        onImportJson={props.onImportJson}
        onAnnounce={props.onAnnounce}
      />
      <SoundscapePanel
        soundscape={props.soundscape}
        volume={props.volume}
        audioUnavailable={props.audioUnavailable}
        isSpeaking={props.isSpeaking}
        speechSupported={props.speechSupported}
        onSelectSoundscape={props.onSelectSoundscape}
        onChangeVolume={props.onChangeVolume}
        onToggleSpeak={props.onToggleSpeak}
      />
    </aside>
  );
}

/**
 * Two-column adaptive workspace pairing the reading canvas with sensory and audio controls.
 */
export function WorkspaceGrid(props: WorkspaceGridProps) {
  return (
    <div className={joinClasses(styles.workspace, props.isZenMode && styles.workspaceZen)}>
      <PrimaryColumn {...props} />
      {props.isZenMode ? null : <ControlsColumn {...props} />}
    </div>
  );
}
