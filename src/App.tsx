import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { SkipLink } from './components/SkipLink';
import { StatusAnnouncer } from './components/StatusAnnouncer';
import { CURATED_PASSAGES } from './constants/passages';
import { CUSTOM_PASSAGE_ID } from './constants/validationLimits';
import { SoundscapePanel } from './features/audio/SoundscapePanel';
import { ReadingStage } from './features/reader/ReadingStage';
import { TextSourcePanel } from './features/reader/TextSourcePanel';
import { SensoryControlPanel } from './features/sensory/SensoryControlPanel';
import { useSensoryPreferences } from './hooks/useSensoryPreferences';
import { useSoundscape } from './hooks/useSoundscape';
import type { ReadingMode } from './types/experience';
import { analyzeDocument } from './utils/readabilityEngine';
import { sanitizeDocumentText } from './utils/sanitizeText';
import {
  loadStoredPassageId,
  loadStoredText,
  saveStoredPassageId,
  saveStoredText,
} from './utils/storage';
import styles from './App.module.css';

const InsightsDrawer = lazy(() =>
  import('./features/insights/InsightsDrawer').then((mod) => ({ default: mod.InsightsDrawer })),
);

const DEFAULT_PASSAGE = CURATED_PASSAGES[0];

/**
 * Root AuraRead Studio application coordinating reading canvas, sensory controls, and insights.
 */
export function App() {
  const fallbackId = DEFAULT_PASSAGE?.id ?? CUSTOM_PASSAGE_ID;
  const fallbackText = DEFAULT_PASSAGE?.content ?? '';

  const [announcement, setAnnouncement] = useState<string>('');
  const [activePassageId, setActivePassageId] = useState<string>(() =>
    loadStoredPassageId(fallbackId),
  );
  const [documentText, setDocumentText] = useState<string>(() => loadStoredText(fallbackText));
  const [readingMode, setReadingMode] = useState<ReadingMode>('editorial');
  const [insightsOpen, setInsightsOpen] = useState<boolean>(false);

  const announce = useCallback((message: string) => {
    setAnnouncement(message);
  }, []);

  const sensory = useSensoryPreferences(announce);
  const audio = useSoundscape(announce);

  const analysis = useMemo(
    () => analyzeDocument(documentText, sensory.preferences.wordsPerMinute),
    [documentText, sensory.preferences.wordsPerMinute],
  );

  const handleSelectPassage = useCallback(
    (passageId: string) => {
      setActivePassageId(passageId);
      saveStoredPassageId(passageId);
      const found = CURATED_PASSAGES.find((item) => item.id === passageId);
      if (found) {
        setDocumentText(found.content);
        saveStoredText(found.content);
        announce(`Loaded passage: ${found.title}.`);
      }
    },
    [announce],
  );

  const handleChangeText = useCallback((nextText: string) => {
    const sanitized = sanitizeDocumentText(nextText);
    setActivePassageId(CUSTOM_PASSAGE_ID);
    setDocumentText(sanitized);
    saveStoredPassageId(CUSTOM_PASSAGE_ID);
    saveStoredText(sanitized);
  }, []);

  const handleChangeMode = useCallback(
    (nextMode: ReadingMode) => {
      setReadingMode(nextMode);
      announce(
        nextMode === 'editorial'
          ? 'Switched to Editorial reading view.'
          : 'Switched to Kinetic stream reading view.',
      );
    },
    [announce],
  );

  return (
    <div className={styles.appShell}>
      <SkipLink targetId="main-content" label="Skip to reading workspace" />
      <StatusAnnouncer message={announcement} />
      <Header
        onOpenInsights={() => {
          setInsightsOpen(true);
        }}
      />

      <main id="main-content" className={styles.main}>
        <HeroBanner analysis={analysis} />
        <ErrorBoundary onReset={sensory.resetPreferences}>
          <div className={styles.workspace}>
            <div className={styles.column}>
              <ReadingStage
                mode={readingMode}
                text={documentText}
                preferences={sensory.preferences}
                onChangeMode={handleChangeMode}
              />
              <TextSourcePanel
                activePassageId={activePassageId}
                text={documentText}
                onSelectPassage={handleSelectPassage}
                onChangeText={handleChangeText}
                onAnnounce={announce}
              />
            </div>

            <aside className={styles.column} aria-label="Sensory and audio customization">
              <SensoryControlPanel
                preferences={sensory.preferences}
                onApplyPreset={sensory.applyPreset}
                onUpdatePreference={sensory.updatePreference}
                onReset={sensory.resetPreferences}
                onExportJson={sensory.exportPresetJson}
                onImportJson={sensory.importPreset}
                onAnnounce={announce}
              />
              <SoundscapePanel
                soundscape={audio.soundscape}
                volume={audio.volume}
                audioUnavailable={audio.audioUnavailable}
                onSelectSoundscape={audio.selectSoundscape}
                onChangeVolume={audio.updateVolume}
              />
            </aside>
          </div>
        </ErrorBoundary>
      </main>

      <footer className={styles.footer}>
        AuraRead Studio · 100% client-side, offline-capable adaptive reading experience · MIT
        License
      </footer>

      <Suspense fallback={null}>
        <InsightsDrawer
          isOpen={insightsOpen}
          analysis={analysis}
          onClose={() => {
            setInsightsOpen(false);
          }}
        />
      </Suspense>
    </div>
  );
}
