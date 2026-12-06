import { useCallback, useMemo, useState } from 'react';
import type { WorkspaceGridProps } from '../components/WorkspaceGrid';
import type { ReadingMode } from '../types/experience';
import { analyzeDocument } from '../utils/readabilityEngine';
import { useDocumentState } from './useDocumentState';
import { useSensoryPreferences } from './useSensoryPreferences';
import { useSoundscape } from './useSoundscape';
import { useSpeechNarration } from './useSpeechNarration';

function mapAudioAndVoiceProps(
  audio: ReturnType<typeof useSoundscape>,
  voice: ReturnType<typeof useSpeechNarration>,
) {
  return {
    soundscape: audio.soundscape,
    volume: audio.volume,
    audioUnavailable: audio.audioUnavailable,
    isSpeaking: voice.isSpeaking,
    speechSupported: voice.speechSupported,
    onSelectSoundscape: audio.selectSoundscape,
    onChangeVolume: audio.updateVolume,
    onToggleSpeak: voice.toggleSpeak,
  };
}

function mapDocAndSensoryProps(
  readingMode: ReadingMode,
  doc: ReturnType<typeof useDocumentState>,
  sensory: ReturnType<typeof useSensoryPreferences>,
  onChangeMode: (mode: ReadingMode) => void,
  onAnnounce: (msg: string) => void,
) {
  return {
    readingMode,
    activePassageId: doc.activePassageId,
    documentText: doc.documentText,
    preferences: sensory.preferences,
    onChangeMode,
    onSelectPassage: doc.selectPassage,
    onChangeText: doc.changeText,
    onApplyPreset: sensory.applyPreset,
    onUpdatePreference: sensory.updatePreference,
    onReset: sensory.resetPreferences,
    onExportJson: sensory.exportPresetJson,
    onImportJson: sensory.importPreset,
    onAnnounce,
  };
}

function useStudioModes(announce: (message: string) => void) {
  const [readingMode, setReadingMode] = useState<ReadingMode>('editorial');
  const [insightsOpen, setInsightsOpen] = useState<boolean>(false);
  const onChangeMode = useCallback(
    (next: ReadingMode) => {
      setReadingMode(next);
      announce(
        next === 'editorial' ? 'Switched to Editorial view.' : 'Switched to Kinetic stream.',
      );
    },
    [announce],
  );
  return { readingMode, insightsOpen, setInsightsOpen, onChangeMode };
}

function useStudioEngines(announce: (message: string) => void) {
  const doc = useDocumentState(announce);
  const sensory = useSensoryPreferences(announce);
  const audio = useSoundscape(announce);
  const voice = useSpeechNarration(doc.documentText, sensory.preferences.wordsPerMinute, announce);
  return { doc, sensory, audio, voice };
}

/**
 * Coordinates workspace state, sensory preferences, audio engines, and readability analysis.
 */
export function useStudioController() {
  const [announcement, setAnnouncement] = useState<string>('');
  const announce = useCallback((message: string) => {
    setAnnouncement(message);
  }, []);
  const modes = useStudioModes(announce);
  const { doc, sensory, audio, voice } = useStudioEngines(announce);
  const analysis = useMemo(
    () => analyzeDocument(doc.documentText, sensory.preferences.wordsPerMinute),
    [doc.documentText, sensory.preferences.wordsPerMinute],
  );
  const workspaceProps: WorkspaceGridProps = {
    ...mapDocAndSensoryProps(modes.readingMode, doc, sensory, modes.onChangeMode, announce),
    ...mapAudioAndVoiceProps(audio, voice),
  };
  return {
    announcement,
    insightsOpen: modes.insightsOpen,
    setInsightsOpen: modes.setInsightsOpen,
    analysis,
    workspaceProps,
    onReset: sensory.resetPreferences,
  };
}
