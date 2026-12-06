import { useEffect, useRef, useState } from 'react';
import { CloseIcon } from '../../components/Icons';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import type { ReadabilityAnalysis } from '../../types/experience';
import styles from './InsightsDrawer.module.css';
import { ComprehensionQuiz, ConceptsAndTakeaways, RhythmStatsSection } from './InsightsSections';

interface InsightsDrawerProps {
  readonly isOpen: boolean;
  readonly analysis: ReadabilityAnalysis;
  readonly onClose: () => void;
}

function DrawerHeader({ onClose }: { readonly onClose: () => void }) {
  return (
    <div className={styles.headerRow}>
      <h2 id="insights-dialog-title" className={styles.title}>
        On-Device Comprehension Insights
      </h2>
      <button
        type="button"
        className={styles.closeButton}
        aria-label="Close insights drawer"
        onClick={onClose}
      >
        <CloseIcon size={18} />
      </button>
    </div>
  );
}

function DrawerBody({ analysis }: { readonly analysis: ReadabilityAnalysis }) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  useEffect(() => {
    setSelectedOption(null);
  }, [analysis.comprehensionQuestion.prompt]);
  return (
    <>
      <RhythmStatsSection analysis={analysis} />
      <ConceptsAndTakeaways analysis={analysis} />
      <ComprehensionQuiz
        question={analysis.comprehensionQuestion}
        selectedOption={selectedOption}
        onSelectOption={setSelectedOption}
      />
    </>
  );
}

/**
 * Accessible slide-over modal presenting on-device rhythm insights and comprehension checks.
 */
export function InsightsDrawer({ isOpen, analysis, onClose }: InsightsDrawerProps) {
  const drawerRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(isOpen, drawerRef, onClose);
  if (!isOpen) {
    return null;
  }
  return (
    <div className={styles.backdrop}>
      <button
        type="button"
        className={styles.backdropButton}
        tabIndex={-1}
        aria-hidden="true"
        onClick={onClose}
      />
      <div
        ref={drawerRef}
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-labelledby="insights-dialog-title"
      >
        <DrawerHeader onClose={onClose} />
        <DrawerBody analysis={analysis} />
      </div>
    </div>
  );
}
