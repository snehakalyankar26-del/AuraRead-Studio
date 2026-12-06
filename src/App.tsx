import { lazy, Suspense } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { SkipLink } from './components/SkipLink';
import { StatusAnnouncer } from './components/StatusAnnouncer';
import { WorkspaceGrid } from './components/WorkspaceGrid';
import { useStudioController } from './hooks/useStudioController';
import styles from './App.module.css';

const InsightsDrawer = lazy(() =>
  import('./features/insights/InsightsDrawer').then((mod) => ({ default: mod.InsightsDrawer })),
);

function MainWorkspace({ ctrl }: { readonly ctrl: ReturnType<typeof useStudioController> }) {
  return (
    <main id="main-content" className={styles.main}>
      {ctrl.isZenMode ? null : <HeroBanner analysis={ctrl.analysis} />}
      <ErrorBoundary onReset={ctrl.onReset}>
        <WorkspaceGrid {...ctrl.workspaceProps} />
      </ErrorBoundary>
    </main>
  );
}

/**
 * Root AuraRead Studio application coordinating reading canvas, sensory controls, and insights.
 */
export function App() {
  const ctrl = useStudioController();
  return (
    <div className={styles.appShell}>
      <SkipLink targetId="main-content" label="Skip to reading workspace" />
      <StatusAnnouncer message={ctrl.announcement} />
      <Header
        onOpenInsights={() => {
          ctrl.setInsightsOpen(true);
        }}
      />
      <MainWorkspace ctrl={ctrl} />
      <footer className={styles.footer}>
        AuraRead Studio · 100% client-side, offline-capable adaptive reading experience · MIT
        License
      </footer>
      <Suspense fallback={null}>
        <InsightsDrawer
          isOpen={ctrl.insightsOpen}
          analysis={ctrl.analysis}
          onClose={() => {
            ctrl.setInsightsOpen(false);
          }}
        />
      </Suspense>
    </div>
  );
}
