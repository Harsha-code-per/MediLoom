/**
 * Root React component pairing the Supply Equilibrium Hero with the code-split Supply Workbench.
 * Manages top-level health readiness, locale switching, and smooth focus handoff to results.
 * Collaborators: src/client/components/layout/HeroEquilibrium.tsx, SupplyWorkbench.tsx
 * Governs: ACCESSIBILITY.md › Focus Management, EFFICIENCY.md › Route Code-Splitting
 */
import { lazy, Suspense, useEffect, useRef, useState, type JSX } from 'react';
import type { HealthResponse } from '../shared/types/contracts.js';
import { AppShell } from './components/layout/AppShell.js';
import { HeroEquilibrium } from './components/layout/HeroEquilibrium.js';
import { SHELL_COPY, type UiCopy } from './config/labels.js';
import { useLocale } from './hooks/use-locale.js';
import { fetchHealthStatus } from './lib/api-client.js';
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

/** Root MediLoom application component. */
export function App(): JSX.Element {
  const { locale, toggleLocale } = useLocale('en');
  const [health, setHealth] = useState<AsyncState<HealthResponse>>({ status: 'loading' });
  const verdictHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const copy = SHELL_COPY[locale];

  useEffect(() => {
    let active = true;
    fetchHealthStatus()
      .then((data) => {
        if (active) {
          setHealth({ status: 'ready', data });
        }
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

  return (
    <AppShell locale={locale} onToggleLocale={toggleLocale}>
      <HeroEquilibrium
        locale={locale}
        engineStatusText={statusText}
        onJumpToWorkbench={() => {
          verdictHeadingRef.current?.focus();
        }}
      />
      <Suspense fallback={<p className="panel">Loading supply workbench...</p>}>
        <LazyWorkbench locale={locale} verdictHeadingRef={verdictHeadingRef} />
      </Suspense>
    </AppShell>
  );
}
