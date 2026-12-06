/**
 * Net procurement recommendation table factoring lead times and inbound redistribution credit.
 * Prevents duplicate purchasing when inter-facility transfers already cover short-term deficits.
 * Collaborators: src/shared/types/plan-contracts.ts, src/client/config/labels.ts
 * Governs: PROBLEM_ALIGNMENT.md › Intelligent Procurement Planning
 */
import type { JSX } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import type { ProcurementOrder } from '../../../shared/types/plan-contracts.js';
import { SHELL_COPY } from '../../config/labels.js';

/** Props for ProcurementTable component. */
export interface ProcurementTableProps {
  readonly locale: Locale;
  readonly procurement: readonly ProcurementOrder[];
}

/** Render accessible replenishment schedule table with reorder points and estimated cost. */
export function ProcurementTable({ locale, procurement }: ProcurementTableProps): JSX.Element {
  const copy = SHELL_COPY[locale];

  return (
    <section className="panel" aria-labelledby="procurement-heading">
      <h2 id="procurement-heading" className="panel-title">
        {copy.procurementHeading}
      </h2>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Facility & Medicine</th>
              <th scope="col">Lead Time</th>
              <th scope="col">Net Stock (incl. Inbound)</th>
              <th scope="col">Reorder Point</th>
              <th scope="col">Order Qty</th>
              <th scope="col">Est. Cost</th>
            </tr>
          </thead>
          <tbody>
            {procurement.map((order) => (
              <tr key={`${order.facilityId}-${order.medicineId}`}>
                <td data-label="Facility & Medicine">
                  <strong>{order.facilityName}</strong> — {order.medicineName}
                  <div className="hint-text">{order.reason}</div>
                </td>
                <td data-label="Lead Time" className="mono-cell">
                  {order.effectiveLeadTimeDays}d
                </td>
                <td data-label="Net Stock" className="mono-cell">
                  {order.netAvailableWithInbound}
                </td>
                <td data-label="Reorder Point" className="mono-cell">
                  {order.reorderPointUnits}
                </td>
                <td data-label="Order Qty" className="mono-cell">
                  <strong>{order.recommendedOrderUnits}</strong>
                </td>
                <td data-label="Est. Cost" className="mono-cell currency-cell">
                  INR {order.estimatedCostInr.toLocaleString('en-IN')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
