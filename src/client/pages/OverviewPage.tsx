/**
 * Overview & Decision Intelligence page at /app/overview.
 * Hosts context configuration, plain-language ward triage, AI decision brief, and module links.
 * Collaborators: ContextBar.tsx, WardAlertTriage.tsx, DecisionVerdictCard.tsx
 * Governs: PROBLEM_ALIGNMENT.md › AI Decision Intelligence
 */
import type { JSX, RefObject } from 'react';
import type { Locale } from '../../shared/types/contracts.js';
import type { SupplyPlanResponse } from '../../shared/types/plan-contracts.js';
import { ContextBar } from '../components/intelligence/ContextBar.js';
import { DecisionVerdictCard } from '../components/intelligence/DecisionVerdictCard.js';
import { WardAlertTriage } from '../components/intelligence/WardAlertTriage.js';
import type { SupplyPlanController } from '../hooks/use-supply-plan.js';
import type { AppRoute } from '../lib/router.js';

/** Props for OverviewPage view. */
export interface OverviewPageProps {
  readonly locale: Locale;
  readonly ctrl: SupplyPlanController;
  readonly plan: SupplyPlanResponse;
  readonly verdictHeadingRef: RefObject<HTMLHeadingElement | null>;
  readonly onNavigate: (route: AppRoute) => void;
}

function ModuleQuickLinks({
  plan,
  onNavigate,
}: {
  readonly plan: SupplyPlanResponse;
  readonly onNavigate: (route: AppRoute) => void;
}): JSX.Element {
  const links: readonly {
    readonly to: AppRoute;
    readonly title: string;
    readonly metric: string;
  }[] = [
    {
      to: '/app/stockout',
      title: 'Stockout Runway & Matrix',
      metric: `${String(plan.summaryMetrics.criticalStockouts)} critical`,
    },
    {
      to: '/app/expiry',
      title: 'FEFO Expiry Rescue',
      metric: `${String(plan.summaryMetrics.atRiskExpiryUnits)}u at risk`,
    },
    {
      to: '/app/redistribution',
      title: 'Redistribution Hub',
      metric: `${String(plan.summaryMetrics.totalTransfersProposed)} proposals`,
    },
    {
      to: '/app/procurement',
      title: 'Procurement Schedule',
      metric: `INR ${plan.summaryMetrics.totalProcurementCostInr.toLocaleString('en-IN')}`,
    },
  ];
  return (
    <section className="quick-nav-grid" aria-label="Module shortcuts">
      {links.map((card) => (
        <a
          key={card.to}
          href={card.to}
          className="quick-nav-card"
          onClick={(e) => {
            e.preventDefault();
            onNavigate(card.to);
          }}
        >
          <span>{card.title}</span>
          <strong>{card.metric} →</strong>
        </a>
      ))}
    </section>
  );
}

/** Render executive intelligence overview and links to each dedicated feature module. */
export function OverviewPage({
  locale,
  ctrl,
  plan,
  verdictHeadingRef,
  onNavigate,
}: OverviewPageProps): JSX.Element {
  return (
    <div className="page-stack">
      <div className="page-title-block">
        <h1>Command Overview</h1>
        <p className="hint-text">
          Configure operational context, triage ward alerts, and review grounded AI supply guidance.
        </p>
      </div>
      <ContextBar
        locale={locale}
        presetId={ctrl.presetId}
        role={ctrl.role}
        scenario={ctrl.scenario}
        onSelectPreset={ctrl.selectPreset}
        onChangeRole={ctrl.setRole}
        onChangeScenario={ctrl.setScenario}
      />
      <WardAlertTriage
        locale={locale}
        triageBanner={ctrl.triageBanner}
        onApplyAlert={ctrl.applyWardAlert}
      />
      <DecisionVerdictCard locale={locale} plan={plan} headingRef={verdictHeadingRef} />
      <ModuleQuickLinks plan={plan} onNavigate={onNavigate} />
    </div>
  );
}
