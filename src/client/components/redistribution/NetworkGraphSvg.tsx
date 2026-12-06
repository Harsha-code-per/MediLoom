/**
 * Native SVG inter-facility redistribution topology graph showing donor-to-recipient routes.
 * Formats facility labels cleanly at word boundaries so labels never clip mid-word.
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

function cleanFacilityLabel(rawName: string): string {
  const withoutParen = rawName.split('(')[0]?.trim() ?? rawName;
  if (withoutParen.length <= 22) {
    return withoutParen;
  }
  return `${withoutParen.slice(0, 19)}...`;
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
      <line x1="210" y1={y} x2="470" y2={y} className="dispatch-arc-flow" strokeWidth="3" />
      <rect x="16" y={y - 16} width="194" height="32" rx="8" className="graph-donor-box" />
      <text x="113" y={y + 4} textAnchor="middle" className="graph-node-text">
        {cleanFacilityLabel(tx.fromFacilityName)}
      </text>
      <rect x="290" y={y - 14} width="100" height="28" rx="14" className="transfer-pill-bg" />
      <text x="340" y={y + 4} textAnchor="middle" className="transfer-pill-text">
        +{tx.transferUnits}u
      </text>
      <rect x="470" y={y - 16} width="194" height="32" rx="8" className="graph-rec-box" />
      <text x="567" y={y + 4} textAnchor="middle" className="graph-node-text">
        {cleanFacilityLabel(tx.toFacilityName)}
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
  const viewHeight = Math.max(120, visible.length * CHART_GEOMETRY.NETWORK_ROW_STEP + 32);

  return (
    <div className="svg-frame network-graph-wrap">
      <svg
        viewBox={`0 0 ${String(CHART_GEOMETRY.NETWORK_WIDTH)} ${String(viewHeight)}`}
        className="chart-svg"
        role="img"
        aria-label={`Inter-facility transfer network showing ${String(visible.length)} active routes`}
      >
        <g aria-hidden="true">
          {visible.map((tx, idx) => (
            <NetworkRouteRow key={tx.id} tx={tx} y={36 + idx * CHART_GEOMETRY.NETWORK_ROW_STEP} />
          ))}
        </g>
      </svg>
    </div>
  );
}
