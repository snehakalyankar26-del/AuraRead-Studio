import { Fragment, useEffect, useMemo, useState } from 'react';
import { segmentParagraphWords } from '../../utils/bionicFormat';
import { joinClasses } from '../../utils/classNames';
import { splitIntoParagraphs } from '../../utils/sanitizeText';
import styles from './EditorialView.module.css';

interface EditorialViewProps {
  readonly text: string;
  readonly anchorHighlight: boolean;
  readonly focusSpotlight: boolean;
}

function ParagraphContent({
  paragraph,
  anchorHighlight,
}: {
  readonly paragraph: string;
  readonly anchorHighlight: boolean;
}) {
  if (!anchorHighlight) {
    return <>{paragraph}</>;
  }
  const segments = segmentParagraphWords(paragraph);
  return (
    <>
      {segments.map((segment, index) => (
        <Fragment key={`${String(index)}-${segment.prefix}`}>
          <strong className={styles.anchorPrefix}>{segment.prefix}</strong>
          {segment.suffix}
          {segment.trailingSpace}
        </Fragment>
      ))}
    </>
  );
}

function SpotlightToolbar({
  activeIndex,
  total,
  onPrev,
  onNext,
}: {
  readonly activeIndex: number;
  readonly total: number;
  readonly onPrev: () => void;
  readonly onNext: () => void;
}) {
  return (
    <div className={styles.spotlightBar}>
      <span className={styles.spotlightInfo}>
        Spotlight on paragraph {activeIndex + 1} of {total}
      </span>
      <div className={styles.spotlightButtons}>
        <button
          type="button"
          className={styles.navButton}
          disabled={activeIndex === 0}
          onClick={onPrev}
        >
          Previous Paragraph
        </button>
        <button
          type="button"
          className={styles.navButton}
          disabled={activeIndex >= total - 1}
          onClick={onNext}
        >
          Next Paragraph
        </button>
      </div>
    </div>
  );
}

/**
 * Renders adaptive long-form reading with optional saccade anchors and paragraph spotlight.
 */
export function EditorialView({ text, anchorHighlight, focusSpotlight }: EditorialViewProps) {
  const paragraphs = useMemo(() => splitIntoParagraphs(text), [text]);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);

  useEffect(() => {
    setFocusedIndex(0);
  }, [text]);

  const activeIndex = paragraphs.length === 0 ? 0 : Math.min(focusedIndex, paragraphs.length - 1);

  if (paragraphs.length === 0) {
    return (
      <div className={styles.emptyState}>
        <p>No reading text loaded. Select a curated passage or paste text above to begin.</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {focusSpotlight ? (
        <SpotlightToolbar
          activeIndex={activeIndex}
          total={paragraphs.length}
          onPrev={() => {
            setFocusedIndex((prev) => Math.max(0, prev - 1));
          }}
          onNext={() => {
            setFocusedIndex((prev) => Math.min(paragraphs.length - 1, prev + 1));
          }}
        />
      ) : null}
      <article className={styles.canvas} aria-label="Formatted reading passage">
        {paragraphs.map((paragraph, index) => {
          const isCurrent = focusSpotlight && index === activeIndex;
          const isDimmed = focusSpotlight && index !== activeIndex;
          const classNames = joinClasses(
            styles.paragraph,
            isCurrent && styles.paragraphActive,
            isDimmed && styles.paragraphDimmed,
          );
          return (
            <p key={`${String(index)}-${paragraph.slice(0, 18)}`} className={classNames}>
              <ParagraphContent paragraph={paragraph} anchorHighlight={anchorHighlight} />
            </p>
          );
        })}
      </article>
    </div>
  );
}
