/**
 * Editable clinical inventory table pairing numeric stock controls with semantic meter indicators.
 * Renders responsive mobile cards with explicit data-label headings and desktop column layout.
 * Collaborators: src/shared/types/plan-contracts.ts, src/client/config/labels.ts
 * Governs: ACCESSIBILITY.md › Semantic Tables & Never Color Alone
 */
import type { JSX } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import type { RiskSeverity, StockoutForecast } from '../../../shared/types/plan-contracts.js';
import { SHELL_COPY } from '../../config/labels.js';

/** Props for InventoryMatrix table component. */
export interface InventoryMatrixProps {
  readonly locale: Locale;
  readonly stockouts: readonly StockoutForecast[];
  readonly onUpdateUnits: (facilityId: string, medicineId: string, nextUnits: number) => void;
}

const SEVERITY_LABEL: Readonly<Record<RiskSeverity, string>> = {
  critical: 'Critical',
  warning: 'Watch',
  healthy: 'Healthy',
};

function InventoryRow({
  row,
  onUpdateUnits,
}: {
  readonly row: StockoutForecast;
  readonly onUpdateUnits: (facilityId: string, medicineId: string, nextUnits: number) => void;
}): JSX.Element {
  const inputId = `units-${row.facilityId}-${row.medicineId}`;
  return (
    <tr>
      <td data-label="Facility">{row.facilityName}</td>
      <td data-label="Medicine">{row.medicineName}</td>
      <td data-label="On-Hand Units">
        <label htmlFor={inputId} className="sr-only">
          Units for {row.facilityName} {row.medicineName}
        </label>
        <input
          id={inputId}
          type="number"
          min={0}
          max={100000}
          className="unit-input"
          value={row.currentUnits}
          onChange={(e) => {
            onUpdateUnits(row.facilityId, row.medicineId, Number(e.target.value));
          }}
        />
      </td>
      <td data-label="Daily Burn" className="mono-cell">
        {row.adjustedDailyBurn}/d
      </td>
      <td data-label="Cover Runway">
        <div className="meter-cell">
          <meter
            min={0}
            max={30}
            low={5}
            high={12}
            optimum={20}
            value={Math.min(30, row.daysOfCover)}
          >
            {row.daysOfCover} days
          </meter>
          <span className="mono-cell">{row.daysOfCover}d</span>
        </div>
      </td>
      <td data-label="Status">
        <span className={`severity-badge severity-${row.severity}`}>
          {SEVERITY_LABEL[row.severity]}
        </span>
      </td>
    </tr>
  );
}

/** Render accessible editable facility inventory matrix with cover meters. */
export function InventoryMatrix({
  locale,
  stockouts,
  onUpdateUnits,
}: InventoryMatrixProps): JSX.Element {
  const copy = SHELL_COPY[locale];

  return (
    <section className="panel" aria-labelledby="inventory-heading">
      <h2 id="inventory-heading" className="panel-title">
        {copy.inventoryHeading}
      </h2>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Facility</th>
              <th scope="col">Medicine</th>
              <th scope="col">On-Hand Units</th>
              <th scope="col">Daily Burn</th>
              <th scope="col">Cover Runway</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {stockouts.map((row) => (
              <InventoryRow
                key={`${row.facilityId}-${row.medicineId}`}
                row={row}
                onUpdateUnits={onUpdateUnits}
              />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
