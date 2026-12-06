/**
 * Root React component rendering the MediLoom scaffold shell and live engine readiness status.
 * Serves as the anchor for lazy-loaded workbench modules built in subsequent steps.
 * Collaborators: src/client/components/layout/AppShell.tsx, src/client/hooks/use-locale.ts
 * Governs: ACCESSIBILITY.md › Landmarks, EFFICIENCY.md › Initial Payload
 */
import { useEffect, useState, type JSX } from 'react';
import type { HealthResponse } from '../shared/types/contracts.js';
import { AppShell } from './components/layout/AppShell.js';
import { SHELL_COPY, type ShellCopy } from './config/labels.js';
import { useLocale } from './hooks/use-locale.js';
import { fetchHealthStatus } from './lib/api-client.js';
import type { AsyncState } from './types/ui-state.js';

function resolveStatusText(health: AsyncState<HealthResponse>, copy: ShellCopy): string {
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
      <section className="hero-panel" aria-labelledby="hero-heading">
        <h1 id="hero-heading">{copy.heroHeadline}</h1>
        <p>{copy.heroSubhead}</p>
        <p className="status-pill" role="status" aria-live="polite">
          {statusText}
        </p>
      </section>
    </AppShell>
  );
}
