/**
 * Dedicated FEFO Medicine Expiry Intelligence page at /app/expiry.
 * Surfaces near-expiry stock exposure in units and INR alongside mitigation guidance.
 * Collaborators: ExpiryHeatmap.tsx
 * Governs: PROBLEM_ALIGNMENT.md › Medicine Expiry Intelligence
 */
import type { JSX } from 'react';
import type { Locale } from '../../shared/types/contracts.js';
import type { SupplyPlanResponse } from '../../shared/types/plan-contracts.js';
import { ExpiryHeatmap } from '../components/expiry/ExpiryHeatmap.js';

/** Props for ExpiryPage view. */
export interface ExpiryPageProps {
  readonly locale: Locale;
  readonly plan: SupplyPlanResponse;
}

/** Render focused FEFO expiry risk analysis page. */
export function ExpiryPage({ locale, plan }: ExpiryPageProps): JSX.Element {
  const totalInrExposure = plan.expiries.reduce((sum, lot) => sum + lot.atRiskValueInr, 0);
  return (
    <div className="page-stack">
      <div className="page-title-block">
        <h1>FEFO Expiry Intelligence</h1>
        <p className="hint-text">
          Total avoidable expiry exposure across active batches:{' '}
          <strong>INR {totalInrExposure.toLocaleString('en-IN')}</strong> (
          {plan.summaryMetrics.atRiskExpiryUnits} units).
        </p>
      </div>
      <ExpiryHeatmap locale={locale} expiries={plan.expiries} />
    </div>
  );
}
