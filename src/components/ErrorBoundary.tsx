import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import styles from './ErrorBoundary.module.css';

interface ErrorBoundaryProps {
  readonly children: ReactNode;
  readonly onReset?: (() => void) | undefined;
}

interface ErrorBoundaryState {
  readonly hasError: boolean;
}

/**
 * Defensive boundary preventing unexpected rendering errors from crashing the app.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public override componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Intentionally suppressed from console output to keep production logs clean.
  }

  private handleReset = (): void => {
    this.setState({ hasError: false });
    this.props.onReset?.();
  };

  public override render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className={styles.fallback} role="alert">
        <h2 className={styles.title}>Reading workspace encountered an issue</h2>
        <p className={styles.message}>
          Your saved document remains safe on this device. Reset the view to continue reading.
        </p>
        <button type="button" className={styles.resetButton} onClick={this.handleReset}>
          Restore workspace
        </button>
      </div>
    );
  }
}
