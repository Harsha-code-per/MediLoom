/**
 * FEFO medicine expiry risk list highlighting near-expiry lots and INR wastage exposure.
 * Ranks lots by avoidable expiry loss and surfaces concrete clinical mitigation guidance.
 * Collaborators: src/shared/types/plan-contracts.ts, src/client/config/labels.ts
 * Governs: PROBLEM_ALIGNMENT.md › Medicine Expiry Intelligence
 */
import type { JSX } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import type { ExpiryRisk } from '../../../shared/types/plan-contracts.js';
import { SHELL_COPY } from '../../config/labels.js';

/** Props for ExpiryHeatmap component. */
export interface ExpiryHeatmapProps {
  readonly locale: Locale;
  readonly expiries: readonly ExpiryRisk[];
}

/** Render FEFO expiry exposure cards ordered by highest at-risk unit loss. */
export function ExpiryHeatmap({ locale, expiries }: ExpiryHeatmapProps): JSX.Element {
  const copy = SHELL_COPY[locale];

  return (
    <section className="panel" aria-labelledby="expiry-heading">
      <h2 id="expiry-heading" className="panel-title">
        {copy.expiryHeading}
      </h2>
      <ul className="expiry-grid">
        {expiries.map((lot) => (
          <li
            key={`${lot.facilityId}-${lot.medicineId}`}
            className={`expiry-card expiry-${lot.severity}`}
          >
            <div className="panel-header-row">
              <strong>
                {lot.facilityName} · {lot.medicineName}
              </strong>
              <span className={`severity-badge severity-${lot.severity}`}>
                Exp {lot.daysToExpiry}d
              </span>
            </div>
            <p className="expiry-metrics">
              At risk: <strong className="mono-cell">{lot.atRiskExpiryUnits}u</strong> (INR{' '}
              {lot.atRiskValueInr.toLocaleString('en-IN')})
            </p>
            <p className="hint-text">{lot.recommendedAction}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
