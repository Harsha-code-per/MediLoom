/**
 * Native SVG inter-facility redistribution topology graph showing donor-to-recipient routes.
 * Renders node tiers and transfer arcs with accessible summary text and zero chart bloat.
 * Collaborators: src/client/config/chart-geometry.ts, src/shared/types/plan-contracts.ts
 * Governs: EFFICIENCY.md › Zero Chart Libraries, ACCESSIBILITY.md › Accessible Diagrams
 */
import type { JSX } from 'react';
import type { RedistributionProposal } from '../../../shared/types/plan-contracts.js';
import { CHART_GEOMETRY } from '../../config/chart-geometry.js';

/** Props for NetworkGraphSvg component. */
export interface NetworkGraphSvgProps {
  readonly transfers: readonly RedistributionProposal[];
}

function NetworkRouteRow({
  tx,
  y,
}: {
  readonly tx: RedistributionProposal;
  readonly y: number;
}): JSX.Element {
  return (
    <g>
      <line x1="150" y1={y} x2="410" y2={y} className="dispatch-arc-flow" strokeWidth="3" />
      <rect x="20" y={y - 14} width="130" height="28" rx="6" className="graph-donor-box" />
      <text x="85" y={y + 5} textAnchor="middle" className="graph-node-text">
        {tx.fromFacilityName.slice(0, 14)}
      </text>
      <rect x="235" y={y - 12} width="90" height="24" rx="12" className="transfer-pill-bg" />
      <text x="280" y={y + 4} textAnchor="middle" className="transfer-pill-text">
        +{tx.transferUnits}u
      </text>
      <rect x="410" y={y - 14} width="130" height="28" rx="6" className="graph-rec-box" />
      <text x="475" y={y + 5} textAnchor="middle" className="graph-node-text">
        {tx.toFacilityName.slice(0, 14)}
      </text>
    </g>
  );
}

/** Render visual donor-to-recipient supply transfer arcs when transfers are proposed. */
export function NetworkGraphSvg({ transfers }: NetworkGraphSvgProps): JSX.Element | null {
  if (transfers.length === 0) {
    return null;
  }
  const visible = transfers.slice(0, CHART_GEOMETRY.SERIES_LIMIT);
  const rowStep = 46;

  return (
    <div className="svg-frame network-graph-wrap">
      <svg
        viewBox={`0 0 ${String(CHART_GEOMETRY.NETWORK_WIDTH)} ${String(CHART_GEOMETRY.NETWORK_HEIGHT)}`}
        className="chart-svg"
        role="img"
        aria-label={`Inter-facility transfer network showing ${String(visible.length)} active routes`}
      >
        <g aria-hidden="true">
          {visible.map((tx, idx) => (
            <NetworkRouteRow key={tx.id} tx={tx} y={40 + idx * rowStep} />
          ))}
        </g>
      </svg>
    </div>
  );
}
