import type { ComprehensionQuestion, ReadabilityAnalysis } from '../../types/experience';
import { joinClasses } from '../../utils/classNames';
import styles from './InsightsDrawer.module.css';

/**
 * Displays sentence, paragraph, average length, and Flesch score metrics.
 */
export function RhythmStatsSection({ analysis }: { readonly analysis: ReadabilityAnalysis }) {
  const stats = [
    { label: 'Sentences', value: String(analysis.sentenceCount) },
    { label: 'Paragraphs', value: String(analysis.paragraphCount) },
    { label: 'Avg Sentence', value: `${String(analysis.averageSentenceLength)} words` },
    { label: 'Flesch Score', value: `${String(analysis.readabilityScore)}/100` },
  ];
  return (
    <section className={styles.section} aria-labelledby="rhythm-heading">
      <h3 id="rhythm-heading" className={styles.sectionTitle}>
        Document Rhythm
      </h3>
      <div className={styles.statsGrid}>
        {stats.map((item) => (
          <div key={item.label} className={styles.statCard}>
            <span className={styles.statLabel}>{item.label}</span>
            <span className={styles.statValue}>{item.value}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function ConceptsList({ keyTerms }: { readonly keyTerms: readonly string[] }) {
  return (
    <section className={styles.section} aria-labelledby="concepts-heading">
      <h3 id="concepts-heading" className={styles.sectionTitle}>
        Key Concepts
      </h3>
      {keyTerms.length > 0 ? (
        <ul className={styles.chipList}>
          {keyTerms.map((term) => (
            <li key={term} className={styles.chip}>
              {term}
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.takeawayList}>Add a longer passage to extract salient concepts.</p>
      )}
    </section>
  );
}

/**
 * Displays extracted key concepts and top representative takeaways.
 */
export function ConceptsAndTakeaways({ analysis }: { readonly analysis: ReadabilityAnalysis }) {
  return (
    <>
      <ConceptsList keyTerms={analysis.keyTerms} />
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
    </>
  );
}

function QuizOptions({
  options,
  selectedOption,
  onSelectOption,
}: {
  readonly options: readonly string[];
  readonly selectedOption: number | null;
  readonly onSelectOption: (index: number) => void;
}) {
  return (
    <div className={styles.optionList}>
      {options.map((option, index) => (
        <button
          key={option}
          type="button"
          aria-pressed={selectedOption === index}
          className={joinClasses(
            styles.optionButton,
            selectedOption === index && styles.optionSelected,
          )}
          onClick={() => {
            onSelectOption(index);
          }}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function QuizCard({
  question,
  selectedOption,
  onSelectOption,
}: {
  readonly question: ComprehensionQuestion;
  readonly selectedOption: number | null;
  readonly onSelectOption: (index: number) => void;
}) {
  const isCorrect = selectedOption === question.correctIndex;
  return (
    <div className={styles.quizBox}>
      <p className={styles.quizPrompt}>{question.prompt}</p>
      <QuizOptions
        options={question.options}
        selectedOption={selectedOption}
        onSelectOption={onSelectOption}
      />
      {selectedOption !== null ? (
        <p
          role="status"
          aria-live="polite"
          className={isCorrect ? styles.feedbackCorrect : styles.feedbackIncorrect}
        >
          {isCorrect ? `Correct! ${question.explanation}` : `Not quite. ${question.explanation}`}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Interactive offline comprehension self-check with immediate accessible feedback.
 */
export function ComprehensionQuiz({
  question,
  selectedOption,
  onSelectOption,
}: {
  readonly question: ComprehensionQuestion;
  readonly selectedOption: number | null;
  readonly onSelectOption: (index: number) => void;
}) {
  return (
    <section className={styles.section} aria-labelledby="quiz-heading">
      <h3 id="quiz-heading" className={styles.sectionTitle}>
        Comprehension Self-Check
      </h3>
      <QuizCard
        question={question}
        selectedOption={selectedOption}
        onSelectOption={onSelectOption}
      />
    </section>
  );
}
