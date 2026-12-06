/**
 * Dedicated Intelligent Procurement Planning page at /app/procurement.
 * Displays lead-time reorder schedules adjusted for inbound redistribution transfers.
 * Collaborators: ProcurementTable.tsx
 * Governs: PROBLEM_ALIGNMENT.md › Intelligent Procurement Planning
 */
import type { JSX } from 'react';
import type { Locale } from '../../shared/types/contracts.js';
import type { SupplyPlanResponse } from '../../shared/types/plan-contracts.js';
import { ProcurementTable } from '../components/procurement/ProcurementTable.js';

/** Props for ProcurementPage view. */
export interface ProcurementPageProps {
  readonly locale: Locale;
  readonly plan: SupplyPlanResponse;
}

/** Render focused net procurement planning page. */
export function ProcurementPage({ locale, plan }: ProcurementPageProps): JSX.Element {
  return (
    <div className="page-stack">
      <div className="page-title-block">
        <h1>Procurement Planner</h1>
        <p className="hint-text">
          Net purchase recommendations after crediting matched inbound transfers · Total Est.{' '}
          <strong>INR {plan.summaryMetrics.totalProcurementCostInr.toLocaleString('en-IN')}</strong>
        </p>
      </div>
      <ProcurementTable locale={locale} procurement={plan.procurement} />
    </div>
  );
}
