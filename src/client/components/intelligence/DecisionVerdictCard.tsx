/**
 * Result-first Decision Intelligence Verdict card presenting AI/rules explanation and KPIs.
 * Focuses the verdict heading cleanly when requested and labels source attribution transparently.
 * Collaborators: src/shared/types/plan-contracts.ts, src/client/config/labels.ts
 * Governs: ACCESSIBILITY.md › Focus Management & Live Regions, PROBLEM_ALIGNMENT.md › Decision Brief
 */
import type { JSX, RefObject } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import type { SupplyPlanResponse } from '../../../shared/types/plan-contracts.js';
import { SHELL_COPY } from '../../config/labels.js';

/** Props for DecisionVerdictCard component. */
export interface DecisionVerdictCardProps {
  readonly locale: Locale;
  readonly plan: SupplyPlanResponse;
  readonly headingRef: RefObject<HTMLHeadingElement | null>;
}

/** Render executive supply verdict, root cause, prioritized action, and 4 KPI figures. */
export function DecisionVerdictCard({
  locale,
  plan,
  headingRef,
}: DecisionVerdictCardProps): JSX.Element {
  const copy = SHELL_COPY[locale];
  const { narrative, summaryMetrics } = plan;
  const sourceLabel = narrative.source === 'gemini' ? copy.sourceGemini : copy.sourceFallback;

  return (
    <section className="panel verdict-panel" aria-labelledby="verdict-heading" aria-live="polite">
      <div className="panel-header-row">
        <h2 id="verdict-heading" ref={headingRef} tabIndex={-1} className="panel-title">
          {copy.verdictHeading}
        </h2>
        <span className="source-badge">{sourceLabel}</span>
      </div>
      <p className="verdict-summary">{narrative.summary}</p>
      <div className="verdict-details">
        <div>
          <h3>Why Risk Occurs</h3>
          <p>{narrative.rootCause}</p>
        </div>
        <div>
          <h3>Next Best Action</h3>
          <p>{narrative.prioritizedAction}</p>
        </div>
      </div>
      <dl className="kpi-strip">
        <div className="kpi-tile">
          <dt>Critical Stockouts</dt>
          <dd className={summaryMetrics.criticalStockouts > 0 ? 'kpi-critical' : 'kpi-healthy'}>
            {summaryMetrics.criticalStockouts}
          </dd>
        </div>
        <div className="kpi-tile">
          <dt>At-Risk Expiry Units</dt>
          <dd className={summaryMetrics.atRiskExpiryUnits > 0 ? 'kpi-warning' : 'kpi-healthy'}>
            {summaryMetrics.atRiskExpiryUnits}
          </dd>
        </div>
        <div className="kpi-tile">
          <dt>Units Redistributed</dt>
          <dd className="kpi-accent">{summaryMetrics.totalUnitsRedistributed}</dd>
        </div>
        <div className="kpi-tile">
          <dt>Net Procurement Cost</dt>
          <dd>INR {summaryMetrics.totalProcurementCostInr.toLocaleString('en-IN')}</dd>
        </div>
      </dl>
    </section>
  );
}
