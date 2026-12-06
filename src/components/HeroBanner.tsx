import type { ReadabilityAnalysis } from '../types/experience';
import styles from './HeroBanner.module.css';

interface HeroBannerProps {
  readonly analysis: ReadabilityAnalysis;
}

function HeroMetrics({ analysis }: HeroBannerProps) {
  return (
    <ul className={styles.metrics} aria-label="Live document metrics">
      <li className={styles.metricItem}>
        <span className={styles.metricLabel}>Words:</span>
        <span className={styles.metricValue}>{analysis.wordCount}</span>
      </li>
      <li className={styles.metricItem}>
        <span className={styles.metricLabel}>Est. Time:</span>
        <span className={styles.metricValue}>{analysis.estimatedMinutes} min</span>
      </li>
      <li className={styles.metricItem}>
        <span className={styles.metricLabel}>Clarity:</span>
        <span className={styles.metricValue}>
          {analysis.readabilityLabel} ({analysis.readabilityScore}/100)
        </span>
      </li>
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
        <p className={styles.eyebrow}>Track 1 · Next-Gen Digital Experiences</p>
        <h1 id="hero-heading" className={styles.heading}>
          Adaptive, Neuro-Inclusive Reading &amp; Focus Studio
        </h1>
        <p className={styles.lead}>
          Transform static text into a personalized multisensory reading environment. Tune
          typography, saccade anchors, guided stream pacing, and calm Web Audio soundscapes locally
          in your browser with zero external APIs.
        </p>
        <HeroMetrics analysis={analysis} />
      </div>
    </section>
  );
}
