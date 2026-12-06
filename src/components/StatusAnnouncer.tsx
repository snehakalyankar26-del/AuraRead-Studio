interface StatusAnnouncerProps {
  readonly message: string;
}

/**
 * Polite live region that announces state changes to assistive technologies.
 */
export function StatusAnnouncer({ message }: StatusAnnouncerProps) {
  return (
    <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
      {message}
    </div>
  );
}
