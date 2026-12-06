/**
 * Interactive 3D Supply Equilibrium Diorama rendered in the opening landing hero viewport.
 * Lets visitors simulate FEFO transfer impact or jump straight into any workspace module.
 * Collaborators: use-hero-motion.ts, LandingPage.tsx, src/client/styles/hero3d.css
 * Governs: PROBLEM_ALIGNMENT.md › Realistic Example, ACCESSIBILITY.md › Interactive Controls
 */
import { useRef, useState, type JSX, type PointerEvent } from 'react';
import { resetStageTilt, tiltStageFromPointer } from '../../hooks/use-hero-motion.js';
import type { AppRoute } from '../../lib/router.js';

const MODULE_SHORTCUTS: readonly { readonly to: AppRoute; readonly label: string }[] = [
  { to: '/app/stockout', label: 'Stockouts' },
  { to: '/app/expiry', label: 'Expiry FEFO' },
  { to: '/app/redistribution', label: 'Redistribution' },
  { to: '/app/procurement', label: 'Procurement' },
];

function SpatialSupplySvg({ simulated }: { readonly simulated: boolean }): JSX.Element {
  const facAY = simulated ? 92 : 128;
  const facAH = simulated ? 52 : 16;
  const facAClass = simulated ? 'stage-pillar stage-pillar-safe' : 'stage-pillar stage-pillar-risk';

  return (
    <svg viewBox="0 0 420 210" className="stage-svg" aria-hidden="true">
      <defs>
        <pattern id="isoGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#dbe4e8" strokeWidth="0.8" />
        </pattern>
      </defs>
      <rect x="8" y="8" width="404" height="194" rx="14" fill="url(#isoGrid)" />
      <path d="M 96 138 Q 210 38 326 124" className="stage-arc-track" fill="none" />
      <path d="M 96 138 Q 210 38 326 124" className="stage-arc-pulse" fill="none" />
      <path d="M 222 156 Q 272 106 326 132" className="stage-arc-secondary" fill="none" />
      <rect x="74" y="48" width="44" height="96" rx="8" className="stage-pillar stage-pillar-hub" />
      <text x="96" y="164" textAnchor="middle" className="stage-svg-label">
        Facility B (100u)
      </text>
      <rect
        x="200"
        y="96"
        width="44"
        height="60"
        rx="8"
        className="stage-pillar stage-pillar-phc"
      />
      <text x="222" y="176" textAnchor="middle" className="stage-svg-label">
        Facility C (20u)
      </text>
      <rect x="304" y={facAY} width="44" height={facAH} rx="8" className={facAClass} />
      <text x="326" y="164" textAnchor="middle" className="stage-svg-label">
        {simulated ? 'Facility A (18u)' : 'Facility A (5u)'}
      </text>
      <circle cx="210" cy="84" r="5" className="stage-node-beacon" />
      <text x="210" y="72" textAnchor="middle" className="stage-svg-transfer">
        +13u Medicine X
      </text>
    </svg>
  );
}

function StageHudCards({ simulated }: { readonly simulated: boolean }): JSX.Element {
  return (
    <div className="stage-hud-grid">
      <div
        className={
          simulated
            ? 'stage-hud-card stage-hud-safe stage-hud-float'
            : 'stage-hud-card stage-hud-risk stage-hud-float'
        }
      >
        <span className="stage-hud-kicker">Facility A Medicine X</span>
        <strong>{simulated ? '14.4d stabilized' : '4.0d until stockout'}</strong>
        <small>{simulated ? '18u after +13u hub rescue' : '5u remaining at 1.25u/day'}</small>
      </div>
      <div className="stage-hud-card stage-hud-hub stage-hud-float">
        <span className="stage-hud-kicker">FEFO Hub Route</span>
        <strong>13u matched (1d transit)</strong>
        <small>87u kept at Facility B for buffer</small>
      </div>
    </div>
  );
}

/** Render interactive 3D spatial supply network stage inside landing hero. */
export function Hero3DStage({
  onNavigate,
}: {
  readonly onNavigate: (route: AppRoute) => void;
}): JSX.Element {
  const [simulated, setSimulated] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    tiltStageFromPointer(
      stageRef.current,
      (e.clientX - rect.left) / rect.width - 0.5,
      (e.clientY - rect.top) / rect.height - 0.5,
    );
  };

  return (
    <div
      className="stage-perspective-wrap hero-entrance"
      onPointerMove={handleMove}
      onPointerLeave={() => {
        if (stageRef.current) resetStageTilt(stageRef.current);
      }}
    >
      <div ref={stageRef} className="stage-3d-plane">
        <div className="stage-plane-head">
          <span className="stage-plane-title">Cluster supply equilibrium</span>
          <button
            type="button"
            className={simulated ? 'stage-sim-btn stage-sim-btn-active' : 'stage-sim-btn'}
            aria-pressed={simulated}
            onClick={() => {
              setSimulated((prev) => !prev);
            }}
          >
            {simulated ? 'Reset baseline' : 'Simulate FEFO rescue'}
          </button>
        </div>
        <SpatialSupplySvg simulated={simulated} />
        <StageHudCards simulated={simulated} />
        <div className="telemetry-links">
          {MODULE_SHORTCUTS.map((mod) => (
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
      </div>
    </div>
  );
}
