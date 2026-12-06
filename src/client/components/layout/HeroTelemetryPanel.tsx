/**
 * Interactive cluster telemetry card rendered inside MediLoom's landing hero.
 * Collaborators: LandingPage.tsx, src/client/lib/router.ts
 * Governs: PROBLEM_ALIGNMENT.md › Realistic Facility Example
 */
import type { JSX } from 'react';
import type { AppRoute } from '../../lib/router.js';

const MODULE_LINKS: readonly { readonly to: AppRoute; readonly label: string }[] = [
  { to: '/app/stockout', label: 'Stockouts' },
  { to: '/app/expiry', label: 'Expiry FEFO' },
  { to: '/app/redistribution', label: 'Redistribution' },
  { to: '/app/procurement', label: 'Procurement' },
];

/** Render live-style facility transfer telemetry preview with direct module jumps. */
export function HeroTelemetryPanel({
  onNavigate,
}: {
  readonly onNavigate: (r: AppRoute) => void;
}): JSX.Element {
  return (
    <aside className="landing-telemetry-card" aria-label="Benchmark cluster snapshot">
      <div className="telemetry-head">
        <span className="telemetry-title">Cluster telemetry snapshot</span>
        <span className="telemetry-pill">13 units rescued</span>
      </div>
      <div className="telemetry-node telemetry-node-critical">
        <div>
          <strong>Facility A (District Referral)</strong>
          <span>Medicine X: 5 units on hand at 1.25/day</span>
        </div>
        <span className="telemetry-tag telemetry-tag-critical">4.0d left</span>
      </div>
      <div className="telemetry-bridge" aria-hidden="true">
        <span className="telemetry-bridge-line" />
        <span className="telemetry-bridge-badge">+13 units matched via FEFO</span>
        <span className="telemetry-bridge-line" />
      </div>
      <div className="telemetry-node telemetry-node-safe">
        <div>
          <strong>Facility B (Regional Hub)</strong>
          <span>100 units available, expires in 22 days</span>
        </div>
        <span className="telemetry-tag telemetry-tag-safe">14.4d cover</span>
      </div>
      <div className="telemetry-links">
        {MODULE_LINKS.map((mod) => (
          <a
            key={mod.to}
            href={mod.to}
            className="telemetry-mod-link"
            onClick={(e) => {
              e.preventDefault();
              onNavigate(mod.to);
            }}
          >
            {mod.label}
          </a>
        ))}
      </div>
    </aside>
  );
}
