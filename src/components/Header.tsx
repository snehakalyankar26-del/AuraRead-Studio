import { BookOpenIcon, SparklesIcon } from './Icons';
import styles from './Header.module.css';

interface HeaderProps {
  readonly onOpenInsights: () => void;
}

/**
 * Top application bar featuring brand identity, offline readiness badge, and insights trigger.
 */
export function Header({ onOpenInsights }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.brandGroup}>
          <span className={styles.brandMark}>
            <BookOpenIcon size={20} />
          </span>
          <div>
            <div className={styles.brandName}>AuraRead Studio</div>
            <div className={styles.brandTag}>Next-Gen Adaptive Digital Experience</div>
          </div>
        </div>
        <div className={styles.actions}>
          <span className={styles.statusPill}>Offline-Ready &amp; On-Device</span>
          <button type="button" className={styles.insightsButton} onClick={onOpenInsights}>
            <SparklesIcon size={18} />
            <span>Insights &amp; Check</span>
          </button>
        </div>
      </div>
    </header>
  );
}
