/**
 * Editorial proof comparison band and quiet closing footer for MediLoom's landing page.
 * Collaborators: src/client/pages/LandingPage.tsx, src/client/config/labels.ts
 * Governs: PROBLEM_ALIGNMENT.md › Realistic Facility Example
 */
import type { JSX } from 'react';
import type { UiCopy } from '../../config/labels.js';
import type { AppRoute } from '../../lib/router.js';

function ProofBarsSection(): JSX.Element {
  return (
    <section className="landing-proof-band" aria-labelledby="proof-heading">
      <div className="landing-container landing-proof-grid">
        <div>
          <h2 id="proof-heading" className="landing-section-title">
            Inter-facility visibility replaces emergency procurement.
          </h2>
          <p className="landing-proof-copy">
            Designed for hospital pharmacy leads, rural primary health center officers, and district
            cold-chain coordinators. Each workflow lives in a dedicated module inside the workbench.
          </p>
        </div>
        <div
          className="proof-bars-card"
          role="img"
          aria-label="Facility A runway rises from 4 days to 14.4 days after redistribution"
        >
          <div className="proof-bar-row">
            <div className="proof-bar-head">
              <span>Facility A without network visibility</span>
              <strong>4.0 days to stockout</strong>
            </div>
            <div className="proof-bar-track">
              <div className="proof-bar-fill proof-bar-risk" />
            </div>
          </div>
          <div className="proof-bar-row">
            <div className="proof-bar-head">
              <span>After FEFO hub-to-clinic transfer (+13 units)</span>
              <strong>14.4 days stabilized</strong>
            </div>
            <div className="proof-bar-track">
              <div className="proof-bar-fill proof-bar-safe" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Render quantitative runway impact comparison and product footer. */
export function LandingProofFooter({
  copy,
  onNavigate,
}: {
  readonly copy: UiCopy;
  readonly onNavigate: (route: AppRoute) => void;
}): JSX.Element {
  return (
    <>
      <ProofBarsSection />
      <footer className="landing-footer landing-container">
        <div className="landing-footer-row">
          <div>
            <p className="landing-footer-headline">Prevent stockouts before shelves empty.</p>
            <p className="landing-footer-meta">
              Deterministic supply engines paired with grounded Gemini 2.5 narratives. No patient
              data stored.
            </p>
          </div>
          <a
            href="/app/overview"
            className="landing-primary-btn"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/app/overview');
            }}
          >
            {copy.heroCta}
          </a>
        </div>
      </footer>
    </>
  );
}
