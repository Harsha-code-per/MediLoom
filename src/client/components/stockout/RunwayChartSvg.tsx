/**
 * Native SVG 14-day stockout runway chart with critical threshold zone and dash patterns.
 * Uses zero third-party chart dependencies and provides an accessible text legend.
 * Collaborators: src/client/config/chart-geometry.ts, src/shared/types/plan-contracts.ts
 * Governs: EFFICIENCY.md › Zero Chart Libraries, ACCESSIBILITY.md › Never Color Alone
 */
import type { JSX } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import type { StockoutForecast } from '../../../shared/types/plan-contracts.js';
import { CHART_GEOMETRY, SERIES_STROKES } from '../../config/chart-geometry.js';
import { SHELL_COPY } from '../../config/labels.js';

/** Props for RunwayChartSvg component. */
export interface RunwayChartSvgProps {
  readonly locale: Locale;
  readonly stockouts: readonly StockoutForecast[];
}

function buildPolylinePoints(series: readonly number[], maxUnits: number): string {
  const innerW = CHART_GEOMETRY.RUNWAY_WIDTH - CHART_GEOMETRY.PAD_LEFT - CHART_GEOMETRY.PAD_RIGHT;
  const innerH = CHART_GEOMETRY.RUNWAY_HEIGHT - CHART_GEOMETRY.PAD_TOP - CHART_GEOMETRY.PAD_BOTTOM;
  return series
    .map((units, day) => {
      const x = CHART_GEOMETRY.PAD_LEFT + (day / CHART_GEOMETRY.HORIZON_DAYS) * innerW;
      const y = CHART_GEOMETRY.PAD_TOP + innerH - (units / maxUnits) * innerH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

function RunwayPolylines({
  topSeries,
  maxUnits,
}: {
  readonly topSeries: readonly StockoutForecast[];
  readonly maxUnits: number;
}): JSX.Element {
  return (
    <>
      {topSeries.map((item, idx) => {
        const stroke = SERIES_STROKES[idx] ?? SERIES_STROKES[0];
        return (
          <polyline
            key={`${item.facilityId}-${item.medicineId}`}
            fill="none"
            stroke={stroke.color}
            strokeWidth="3"
            strokeDasharray={stroke.dash}
            points={buildPolylinePoints(item.runwaySeries, maxUnits)}
          />
        );
      })}
    </>
  );
}

function RunwaySvgCanvas({
  topSeries,
}: {
  readonly topSeries: readonly StockoutForecast[];
}): JSX.Element {
  const maxUnits = Math.max(10, ...topSeries.flatMap((s) => s.runwaySeries));
  const innerW = CHART_GEOMETRY.RUNWAY_WIDTH - CHART_GEOMETRY.PAD_LEFT - CHART_GEOMETRY.PAD_RIGHT;
  const innerH = CHART_GEOMETRY.RUNWAY_HEIGHT - CHART_GEOMETRY.PAD_TOP - CHART_GEOMETRY.PAD_BOTTOM;
  const critX =
    CHART_GEOMETRY.PAD_LEFT +
    (CHART_GEOMETRY.CRITICAL_DAYS_X / CHART_GEOMETRY.HORIZON_DAYS) * innerW;

  return (
    <div className="svg-frame">
      <svg
        viewBox={`0 0 ${String(CHART_GEOMETRY.RUNWAY_WIDTH)} ${String(CHART_GEOMETRY.RUNWAY_HEIGHT)}`}
        className="chart-svg"
        role="img"
        aria-label="14-day predictive stockout forecast chart highlighting the 5-day critical threshold"
      >
        <g aria-hidden="true">
          <rect
            x={CHART_GEOMETRY.PAD_LEFT}
            y={CHART_GEOMETRY.PAD_TOP}
            width={critX - CHART_GEOMETRY.PAD_LEFT}
            height={innerH}
            className="critical-zone-band"
          />
          <line
            x1={critX}
            y1={CHART_GEOMETRY.PAD_TOP}
            x2={critX}
            y2={CHART_GEOMETRY.PAD_TOP + innerH}
            className="critical-threshold-line"
          />
          <text x={critX + 6} y={CHART_GEOMETRY.PAD_TOP + 14} className="chart-label">
            5d Critical Horizon
          </text>
          <RunwayPolylines topSeries={topSeries} maxUnits={maxUnits} />
          <text
            x={CHART_GEOMETRY.PAD_LEFT}
            y={CHART_GEOMETRY.RUNWAY_HEIGHT - 10}
            className="chart-axis-text"
          >
            Today (Day 0)
          </text>
          <text
            x={CHART_GEOMETRY.RUNWAY_WIDTH - CHART_GEOMETRY.PAD_RIGHT}
            y={CHART_GEOMETRY.RUNWAY_HEIGHT - 10}
            textAnchor="end"
            className="chart-axis-text"
          >
            Day 14
          </text>
        </g>
      </svg>
    </div>
  );
}

function RunwayLegendList({
  topSeries,
}: {
  readonly topSeries: readonly StockoutForecast[];
}): JSX.Element {
  return (
    <ul className="legend-list">
      {topSeries.map((item, idx) => {
        const stroke = SERIES_STROKES[idx] ?? SERIES_STROKES[0];
        return (
          <li key={`${item.facilityId}-${item.medicineId}`} className="legend-item">
            <span
              className="legend-swatch"
              style={{ backgroundColor: stroke.color }}
              aria-hidden="true"
            />
            <span>
              {item.facilityName} — {item.medicineName}: <strong>{item.daysOfCover}d cover</strong>{' '}
              ({item.severity})
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Render accessible 14-day inventory depletion SVG curves for top at-risk medicines. */
export function RunwayChartSvg({ locale, stockouts }: RunwayChartSvgProps): JSX.Element {
  const copy = SHELL_COPY[locale];
  const topSeries = stockouts.slice(0, CHART_GEOMETRY.SERIES_LIMIT);

  return (
    <section className="panel" aria-labelledby="runway-heading">
      <h2 id="runway-heading" className="panel-title">
        {copy.runwayHeading}
      </h2>
      <RunwaySvgCanvas topSeries={topSeries} />
      <RunwayLegendList topSeries={topSeries} />
    </section>
  );
}
