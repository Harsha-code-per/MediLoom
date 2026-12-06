/**
 * Overview & Decision Intelligence page at /app/overview.
 * Pairs top-level executive KPI cards with context selection, ward alert triage, and AI brief.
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

function OverviewKpiStrip({
  plan,
  onNavigate,
}: {
  readonly plan: SupplyPlanResponse;
  readonly onNavigate: (route: AppRoute) => void;
}): JSX.Element {
  const m = plan.summaryMetrics;
  const kpis: readonly {
    readonly to: AppRoute;
    readonly label: string;
    readonly value: string;
    readonly sub: string;
  }[] = [
    {
      to: '/app/stockout',
      label: 'Critical Stockouts',
      value: String(m.criticalStockouts),
      sub: 'View 14-day runway',
    },
    {
      to: '/app/expiry',
      label: 'At-Risk Expiry Units',
      value: `${String(m.atRiskExpiryUnits)} units`,
      sub: 'Inspect FEFO batches',
    },
    {
      to: '/app/redistribution',
      label: 'Matched Transfers',
      value: `${String(m.totalTransfersProposed)} (${String(m.totalUnitsRedistributed)}u)`,
      sub: 'Review route approvals',
    },
    {
      to: '/app/procurement',
      label: 'Net Procurement',
      value: `INR ${m.totalProcurementCostInr.toLocaleString('en-IN')}`,
      sub: 'Open reorder schedule',
    },
  ];
  return (
    <section className="overview-kpi-grid" aria-label="Supply summary metrics">
      {kpis.map((item) => (
        <a
          key={item.to}
          href={item.to}
          className="overview-kpi-card"
          onClick={(e) => {
            e.preventDefault();
            onNavigate(item.to);
          }}
        >
          <span className="overview-kpi-label">{item.label}</span>
          <strong className="overview-kpi-value">{item.value}</strong>
          <span className="overview-kpi-sub">{item.sub}</span>
        </a>
      ))}
    </section>
  );
}

/** Render executive intelligence overview and context controls. */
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
          Configure operational context, triage ward alerts, and inspect grounded supply guidance.
        </p>
      </div>
      <OverviewKpiStrip plan={plan} onNavigate={onNavigate} />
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
    </div>
  );
}
