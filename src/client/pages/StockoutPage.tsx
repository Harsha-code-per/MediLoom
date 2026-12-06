/**
 * Dedicated Predictive Stockout & Live Inventory Matrix page at /app/stockout.
 * Displays the 14-day depletion SVG curve and editable facility inventory table.
 * Collaborators: RunwayChartSvg.tsx, InventoryMatrix.tsx
 * Governs: PROBLEM_ALIGNMENT.md › Predictive Stockout Intelligence
 */
import type { JSX } from 'react';
import type { Locale } from '../../shared/types/contracts.js';
import type { SupplyPlanResponse } from '../../shared/types/plan-contracts.js';
import { InventoryMatrix } from '../components/stockout/InventoryMatrix.js';
import { RunwayChartSvg } from '../components/stockout/RunwayChartSvg.js';

/** Props for StockoutPage view. */
export interface StockoutPageProps {
  readonly locale: Locale;
  readonly plan: SupplyPlanResponse;
  readonly onUpdateUnits: (facilityId: string, medicineId: string, nextUnits: number) => void;
}

/** Render focused stockout trajectory and editable facility inventory workspace. */
export function StockoutPage({ locale, plan, onUpdateUnits }: StockoutPageProps): JSX.Element {
  return (
    <div className="page-stack">
      <div className="page-title-block">
        <h1>Predictive Stockouts</h1>
        <p className="hint-text">
          Inspect 14-day depletion curves and edit on-hand units to test stockout thresholds live.
        </p>
      </div>
      <RunwayChartSvg locale={locale} stockouts={plan.stockouts} />
      <InventoryMatrix locale={locale} stockouts={plan.stockouts} onUpdateUnits={onUpdateUnits} />
    </div>
  );
}
