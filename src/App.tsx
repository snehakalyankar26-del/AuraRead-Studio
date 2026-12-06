import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { SkipLink } from './components/SkipLink';
import { StatusAnnouncer } from './components/StatusAnnouncer';
import { SoundscapePanel } from './features/audio/SoundscapePanel';
import { ReadingStage } from './features/reader/ReadingStage';
import { TextSourcePanel } from './features/reader/TextSourcePanel';
import { SensoryControlPanel } from './features/sensory/SensoryControlPanel';
import { useDocumentState } from './hooks/useDocumentState';
import { useSensoryPreferences } from './hooks/useSensoryPreferences';
import { useSoundscape } from './hooks/useSoundscape';
import type { ReadingMode } from './types/experience';
import { analyzeDocument } from './utils/readabilityEngine';
import styles from './App.module.css';

const InsightsDrawer = lazy(() =>
  import('./features/insights/InsightsDrawer').then((mod) => ({ default: mod.InsightsDrawer })),
);

/**
 * Root AuraRead Studio application coordinating reading canvas, sensory controls, and insights.
 */
export function App() {
  const [announcement, setAnnouncement] = useState<string>('');
  const [readingMode, setReadingMode] = useState<ReadingMode>('editorial');
  const [insightsOpen, setInsightsOpen] = useState<boolean>(false);

  const announce = useCallback((message: string) => {
    setAnnouncement(message);
  }, []);

  const doc = useDocumentState(announce);
  const sensory = useSensoryPreferences(announce);
  const audio = useSoundscape(announce);

  const analysis = useMemo(
    () => analyzeDocument(doc.documentText, sensory.preferences.wordsPerMinute),
    [doc.documentText, sensory.preferences.wordsPerMinute],
  );

  const handleChangeMode = useCallback(
    (nextMode: ReadingMode) => {
      setReadingMode(nextMode);
      const msg =
        nextMode === 'editorial'
          ? 'Switched to Editorial reading view.'
          : 'Switched to Kinetic stream reading view.';
      announce(msg);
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
                text={doc.documentText}
                preferences={sensory.preferences}
                onChangeMode={handleChangeMode}
              />
              <TextSourcePanel
                activePassageId={doc.activePassageId}
                text={doc.documentText}
                onSelectPassage={doc.selectPassage}
                onChangeText={doc.changeText}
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
