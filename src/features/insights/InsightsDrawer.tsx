import { useEffect, useRef, useState } from 'react';
import { CloseIcon } from '../../components/Icons';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import type { ReadabilityAnalysis } from '../../types/experience';
import { joinClasses } from '../../utils/classNames';
import styles from './InsightsDrawer.module.css';

interface InsightsDrawerProps {
  readonly isOpen: boolean;
  readonly analysis: ReadabilityAnalysis;
  readonly onClose: () => void;
}

/**
 * Accessible slide-over modal presenting on-device rhythm insights and comprehension checks.
 */
export function InsightsDrawer({ isOpen, analysis, onClose }: InsightsDrawerProps) {
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  useFocusTrap(isOpen, drawerRef, onClose);

  useEffect(() => {
    setSelectedOption(null);
  }, [analysis.comprehensionQuestion.prompt]);

  if (!isOpen) {
    return null;
  }

  const { comprehensionQuestion } = analysis;
  const isCorrect = selectedOption === comprehensionQuestion.correctIndex;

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

        <section className={styles.section} aria-labelledby="rhythm-heading">
          <h3 id="rhythm-heading" className={styles.sectionTitle}>
            Document Rhythm
          </h3>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Sentences</span>
              <span className={styles.statValue}>{analysis.sentenceCount}</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Paragraphs</span>
              <span className={styles.statValue}>{analysis.paragraphCount}</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Avg Sentence</span>
              <span className={styles.statValue}>{analysis.averageSentenceLength} words</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Flesch Score</span>
              <span className={styles.statValue}>{analysis.readabilityScore}/100</span>
            </div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="concepts-heading">
          <h3 id="concepts-heading" className={styles.sectionTitle}>
            Key Concepts
          </h3>
          {analysis.keyTerms.length > 0 ? (
            <ul className={styles.chipList}>
              {analysis.keyTerms.map((term) => (
                <li key={term} className={styles.chip}>
                  {term}
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.takeawayList}>Add a longer passage to extract salient concepts.</p>
          )}
        </section>

        <section className={styles.section} aria-labelledby="takeaways-heading">
          <h3 id="takeaways-heading" className={styles.sectionTitle}>
            Extracted Takeaways
          </h3>
          <ol className={styles.takeawayList}>
            {analysis.takeaways.map((item, idx) => (
              <li key={`${String(idx)}-${item.slice(0, 16)}`}>{item}</li>
            ))}
          </ol>
        </section>

        <section className={styles.section} aria-labelledby="quiz-heading">
          <h3 id="quiz-heading" className={styles.sectionTitle}>
            Comprehension Self-Check
          </h3>
          <div className={styles.quizBox}>
            <p className={styles.quizPrompt}>{comprehensionQuestion.prompt}</p>
            <div className={styles.optionList}>
              {comprehensionQuestion.options.map((option, index) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={selectedOption === index}
                  className={joinClasses(
                    styles.optionButton,
                    selectedOption === index && styles.optionSelected,
                  )}
                  onClick={() => {
                    setSelectedOption(index);
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
            {selectedOption !== null ? (
              <p
                role="status"
                aria-live="polite"
                className={isCorrect ? styles.feedbackCorrect : styles.feedbackIncorrect}
              >
                {isCorrect
                  ? `Correct! ${comprehensionQuestion.explanation}`
                  : `Not quite. ${comprehensionQuestion.explanation}`}
              </p>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
