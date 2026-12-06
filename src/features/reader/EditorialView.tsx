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
  return (
    <>
      {segmentParagraphWords(paragraph).map((seg, index) => (
        <Fragment key={`${String(index)}-${seg.prefix}`}>
          <strong className={styles.anchorPrefix}>{seg.prefix}</strong>
          {seg.suffix}
          {seg.trailingSpace}
        </Fragment>
      ))}
    </>
  );
}

function SpotlightBtn({
  label,
  disabled,
  onClick,
}: {
  readonly label: string;
  readonly disabled: boolean;
  readonly onClick: () => void;
}) {
  return (
    <button type="button" className={styles.navButton} disabled={disabled} onClick={onClick}>
      {label}
    </button>
  );
}

function SpotlightToolbar(props: {
  readonly activeIndex: number;
  readonly total: number;
  readonly onPrev: () => void;
  readonly onNext: () => void;
}) {
  const { activeIndex, total, onPrev, onNext } = props;
  return (
    <div className={styles.spotlightBar}>
      <span className={styles.spotlightInfo}>
        Spotlight on paragraph {activeIndex + 1} of {total}
      </span>
      <div className={styles.spotlightButtons}>
        <SpotlightBtn label="Previous Paragraph" disabled={activeIndex === 0} onClick={onPrev} />
        <SpotlightBtn label="Next Paragraph" disabled={activeIndex >= total - 1} onClick={onNext} />
      </div>
    </div>
  );
}

function EditorialParagraphList(props: {
  readonly paragraphs: readonly string[];
  readonly activeIndex: number;
  readonly focusSpotlight: boolean;
  readonly anchorHighlight: boolean;
}) {
  const { paragraphs, activeIndex, focusSpotlight, anchorHighlight } = props;
  return (
    <article className={styles.canvas} aria-label="Formatted reading passage">
      {paragraphs.map((paragraph, index) => {
        const cls = joinClasses(
          styles.paragraph,
          focusSpotlight && index === activeIndex && styles.paragraphActive,
          focusSpotlight && index !== activeIndex && styles.paragraphDimmed,
        );
        return (
          <p key={`${String(index)}-${paragraph.slice(0, 18)}`} className={cls}>
            <ParagraphContent paragraph={paragraph} anchorHighlight={anchorHighlight} />
          </p>
        );
      })}
    </article>
  );
}

function useParagraphSpotlight(text: string, paragraphCount: number) {
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  useEffect(() => {
    setFocusedIndex(0);
  }, [text]);
  const activeIndex = paragraphCount === 0 ? 0 : Math.min(focusedIndex, paragraphCount - 1);
  const prev = () => {
    setFocusedIndex((p) => Math.max(0, p - 1));
  };
  const next = () => {
    setFocusedIndex((p) => Math.min(paragraphCount - 1, p + 1));
  };
  return { activeIndex, prev, next };
}

/**
 * Renders adaptive long-form reading with optional saccade anchors and paragraph spotlight.
 */
export function EditorialView({ text, anchorHighlight, focusSpotlight }: EditorialViewProps) {
  const paragraphs = useMemo(() => splitIntoParagraphs(text), [text]);
  const spotlight = useParagraphSpotlight(text, paragraphs.length);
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
          activeIndex={spotlight.activeIndex}
          total={paragraphs.length}
          onPrev={spotlight.prev}
          onNext={spotlight.next}
        />
      ) : null}
      <EditorialParagraphList
        paragraphs={paragraphs}
        activeIndex={spotlight.activeIndex}
        focusSpotlight={focusSpotlight}
        anchorHighlight={anchorHighlight}
      />
    </div>
  );
}
