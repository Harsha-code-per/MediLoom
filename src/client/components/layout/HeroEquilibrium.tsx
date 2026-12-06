/**
 * Interactive Supply Equilibrium Hero visualizing preventive redistribution across facilities.
 * Contained inside overflow: clip and respects prefers-reduced-motion.
 * Collaborators: src/client/config/labels.ts, src/client/config/chart-geometry.ts
 * Governs: ACCESSIBILITY.md › Reduced Motion & Reflow, PROBLEM_ALIGNMENT.md › Core Concept
 */
import type { JSX } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import { CHART_GEOMETRY } from '../../config/chart-geometry.js';
import { SHELL_COPY } from '../../config/labels.js';

/** Props for HeroEquilibrium landing section. */
export interface HeroEquilibriumProps {
  readonly locale: Locale;
  readonly engineStatusText: string;
  readonly onJumpToWorkbench: () => void;
}

function HeroDiagramSvg(): JSX.Element {
  return (
    <div className="hero-diagram-wrap">
      <svg
        viewBox={`0 0 ${String(CHART_GEOMETRY.HERO_WIDTH)} ${String(CHART_GEOMETRY.HERO_HEIGHT)}`}
        className="hero-svg"
        role="img"
        aria-label="Supply equilibrium diagram showing surplus from Facility B routing to Facility A before day-4 stockout"
      >
        <g aria-hidden="true">
          <path
            d="M 110 150 Q 260 30 410 130"
            className="dispatch-arc-track"
            fill="none"
            strokeWidth="3"
          />
          <path
            d="M 110 150 Q 260 30 410 130"
            className="dispatch-arc-flow"
            fill="none"
            strokeWidth="3"
          />
          <circle cx="110" cy="150" r="32" className="node-surplus" />
          <text x="110" y="146" textAnchor="middle" className="node-title">
            Facility B
          </text>
          <text x="110" y="164" textAnchor="middle" className="node-meta">
            100u · Exp 22d
          </text>
          <circle cx="410" cy="130" r="32" className="node-deficit" />
          <text x="410" y="126" textAnchor="middle" className="node-title">
            Facility A
          </text>
          <text x="410" y="144" textAnchor="middle" className="node-meta">
            5u · 4d left
          </text>
          <rect x="200" y="54" width="120" height="28" rx="14" className="transfer-pill-bg" />
          <text x="260" y="73" textAnchor="middle" className="transfer-pill-text">
            Transfer +13u
          </text>
        </g>
      </svg>
    </div>
  );
}

/** Render editorial clinical cartography hero with live animated equilibrium diagram. */
export function HeroEquilibrium({
  locale,
  engineStatusText,
  onJumpToWorkbench,
}: HeroEquilibriumProps): JSX.Element {
  const copy = SHELL_COPY[locale];

  return (
    <section className="hero-panel" aria-labelledby="hero-heading">
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="status-pill" role="status" aria-live="polite">
            {engineStatusText}
          </p>
          <h1 id="hero-heading">{copy.heroHeadline}</h1>
          <p className="hero-lead">{copy.heroSubhead}</p>
          <button type="button" className="primary-cta" onClick={onJumpToWorkbench}>
            {copy.heroCta}
          </button>
        </div>
        <HeroDiagramSvg />
      </div>
      <div className="how-strip" aria-labelledby="how-heading">
        <h2 id="how-heading" className="section-kicker">
          {copy.howTitle}
        </h2>
        <ol className="how-list">
          {copy.howSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}
