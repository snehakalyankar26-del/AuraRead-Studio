import type { ReadabilityAnalysis } from '../types/experience';
import styles from './HeroBanner.module.css';

interface HeroBannerProps {
  readonly analysis: ReadabilityAnalysis;
}

function MetricChip({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <li className={styles.metricItem}>
      <span className={styles.metricLabel}>{label}:</span>
      <span className={styles.metricValue}>{value}</span>
    </li>
  );
}

function HeroMetrics({ analysis }: HeroBannerProps) {
  const topTerms = analysis.keyTerms.slice(0, 3).join(' · ');
  return (
    <ul className={styles.metrics} aria-label="Live document metrics">
      <MetricChip label="Words" value={String(analysis.wordCount)} />
      <MetricChip label="Est. Time" value={`${String(analysis.estimatedMinutes)} min`} />
      <MetricChip
        label="Clarity"
        value={`${analysis.readabilityLabel} (${String(analysis.readabilityScore)}/100)`}
      />
      {topTerms ? <MetricChip label="Key Topics" value={topTerms} /> : null}
    </ul>
  );
}

/**
 * Introduces the workspace purpose and displays real-time on-device reading metrics.
 */
export function HeroBanner({ analysis }: HeroBannerProps) {
  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div className={styles.card}>
        <div className={styles.topRow}>
          <p className={styles.eyebrow}>Track 1 · Next-Gen Digital Experiences</p>
          <p className={styles.audienceTag}>Neuro-Inclusive · Students · Researchers</p>
        </div>
        <h1 id="hero-heading" className={styles.heading}>
          Adaptive, Neuro-Inclusive Reading &amp; Focus Studio
        </h1>
        <p className={styles.lead}>
          Transform static text into a personalized multisensory reading environment. Tune
          typography, saccade anchors, guided stream pacing, and local Web Audio &amp; Voice
          narration in your browser with zero external APIs.
        </p>
        <HeroMetrics analysis={analysis} />
      </div>
    </section>
  );
}
