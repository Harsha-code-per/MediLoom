/**
 * Multi-page workspace container routing /app/* paths across dedicated MediLoom feature pages.
 * Shares supply plan state seamlessly across Overview, Stockouts, Expiry, Redistribution, and Orders.
 * Collaborators: src/client/components/layout/WorkspaceShell.tsx, src/client/pages/*
 * Governs: EFFICIENCY.md › Route Code-Splitting, ACCESSIBILITY.md › Focus Management
 */
import { useRef, type JSX } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import type { SupplyPlanResponse } from '../../../shared/types/plan-contracts.js';
import { useSupplyPlan, type SupplyPlanController } from '../../hooks/use-supply-plan.js';
import type { AppRoute } from '../../lib/router.js';
import { ExpiryPage } from '../../pages/ExpiryPage.js';
import { OverviewPage } from '../../pages/OverviewPage.js';
import { ProcurementPage } from '../../pages/ProcurementPage.js';
import { RedistributionPage } from '../../pages/RedistributionPage.js';
import { StockoutPage } from '../../pages/StockoutPage.js';
import { WorkspaceShell } from '../layout/WorkspaceShell.js';

/** Props for SupplyWorkbench workspace router. */
export interface SupplyWorkbenchProps {
  readonly route: Exclude<AppRoute, '/'>;
  readonly locale: Locale;
  readonly engineStatusText: string;
  readonly onToggleLocale: () => void;
  readonly onNavigate: (route: AppRoute) => void;
}

function ActiveFeaturePage(params: {
  readonly route: Exclude<AppRoute, '/'>;
  readonly locale: Locale;
  readonly ctrl: SupplyPlanController;
  readonly plan: SupplyPlanResponse;
  readonly verdictHeadingRef: React.RefObject<HTMLHeadingElement | null>;
  readonly onNavigate: (route: AppRoute) => void;
}): JSX.Element {
  const { route, locale, ctrl, plan, verdictHeadingRef, onNavigate } = params;
  if (route === '/app/stockout') {
    return <StockoutPage locale={locale} plan={plan} onUpdateUnits={ctrl.updateUnits} />;
  }
  if (route === '/app/expiry') {
    return <ExpiryPage locale={locale} plan={plan} />;
  }
  if (route === '/app/redistribution') {
    return (
      <RedistributionPage
        locale={locale}
        plan={plan}
        statuses={ctrl.transferStatuses}
        onUpdateStatus={ctrl.updateTransferStatus}
      />
    );
  }
  if (route === '/app/procurement') {
    return <ProcurementPage locale={locale} plan={plan} />;
  }
  return (
    <OverviewPage
      locale={locale}
      ctrl={ctrl}
      plan={plan}
      verdictHeadingRef={verdictHeadingRef}
      onNavigate={onNavigate}
    />
  );
}

/** Render the active feature page inside MediLoom's responsive multi-page workspace shell. */
export function SupplyWorkbench({
  route,
  locale,
  engineStatusText,
  onToggleLocale,
  onNavigate,
}: SupplyWorkbenchProps): JSX.Element {
  const ctrl = useSupplyPlan(locale);
  const verdictHeadingRef = useRef<HTMLHeadingElement | null>(null);

  return (
    <WorkspaceShell
      route={route}
      locale={locale}
      engineStatusText={engineStatusText}
      onToggleLocale={onToggleLocale}
      onNavigate={onNavigate}
    >
      {ctrl.planState.status === 'loading' ? (
        <p className="panel" role="status">
          Computing supply runway and constrained transfers...
        </p>
      ) : null}
      {ctrl.planState.status === 'error' ? (
        <p className="error-summary" role="alert">
          {ctrl.planState.message}
        </p>
      ) : null}
      {ctrl.planState.status === 'ready' ? (
        <ActiveFeaturePage
          route={route}
          locale={locale}
          ctrl={ctrl}
          plan={ctrl.planState.data}
          verdictHeadingRef={verdictHeadingRef}
          onNavigate={onNavigate}
        />
      ) : null}
    </WorkspaceShell>
  );
}
