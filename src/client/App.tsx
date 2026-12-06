/**
 * Root React component separating the editorial Landing Page (/) from the lazy-loaded product (/app/*).
 * Keeps initial landing payload minimal while sharing locale and engine readiness across routes.
 * Collaborators: src/client/pages/LandingPage.tsx, SupplyWorkbench.tsx, src/client/lib/router.ts
 * Governs: EFFICIENCY.md › Route Code-Splitting, ACCESSIBILITY.md › Landmarks
 */
import { lazy, Suspense, useEffect, useState, type JSX } from 'react';
import type { HealthResponse } from '../shared/types/contracts.js';
import { SHELL_COPY, type UiCopy } from './config/labels.js';
import { useLocale } from './hooks/use-locale.js';
import { fetchHealthStatus } from './lib/api-client.js';
import { useAppRoute } from './lib/router.js';
import { LandingPage } from './pages/LandingPage.js';
import type { AsyncState } from './types/ui-state.js';

const LazyWorkbench = lazy(() =>
  import('./components/workbench/SupplyWorkbench.js').then((mod) => ({
    default: mod.SupplyWorkbench,
  })),
);

function resolveStatusText(health: AsyncState<HealthResponse>, copy: UiCopy): string {
  if (health.status === 'ready') {
    return copy.statusReady;
  }
  if (health.status === 'error') {
    return copy.statusOffline;
  }
  return copy.statusChecking;
}

/** Root MediLoom application component routing between landing and workspace modules. */
export function App(): JSX.Element {
  const { locale, toggleLocale } = useLocale('en');
  const { route, navigate } = useAppRoute();
  const [health, setHealth] = useState<AsyncState<HealthResponse>>({ status: 'loading' });
  const copy = SHELL_COPY[locale];

  useEffect(() => {
    let active = true;
    fetchHealthStatus()
      .then((data) => {
        if (active) setHealth({ status: 'ready', data });
      })
      .catch((err: unknown) => {
        if (active) {
          setHealth({
            status: 'error',
            message: err instanceof Error ? err.message : copy.statusOffline,
          });
        }
      });
    return () => {
      active = false;
    };
  }, [copy.statusOffline]);

  const statusText = resolveStatusText(health, copy);

  if (route === '/') {
    return (
      <LandingPage
        locale={locale}
        engineStatusText={statusText}
        onToggleLocale={toggleLocale}
        onNavigate={navigate}
      />
    );
  }

  return (
    <Suspense fallback={<p className="panel">Loading workspace...</p>}>
      <LazyWorkbench
        route={route}
        locale={locale}
        engineStatusText={statusText}
        onToggleLocale={toggleLocale}
        onNavigate={navigate}
      />
    </Suspense>
  );
}
