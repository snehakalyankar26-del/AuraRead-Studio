import styles from './SkipLink.module.css';

interface SkipLinkProps {
  readonly targetId: string;
  readonly label: string;
}

/**
 * Keyboard-accessible skip link allowing immediate navigation to the main workspace.
 */
export function SkipLink({ targetId, label }: SkipLinkProps) {
  return (
    <a className={styles.skipLink} href={`#${targetId}`}>
      {label}
    </a>
  );
}
