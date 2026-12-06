/**
 * Editorial proof band and footer CTA section for MediLoom's landing page.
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
            Visibility beats emergency airlifts.
          </h2>
          <p className="landing-proof-copy">
            Built for hospital pharmacy leads, rural PHC officers, and district cold-chain teams.
            Each supply-chain workflow lives in its own focused workspace module.
          </p>
        </div>
        <div
          className="proof-bars-card"
          role="img"
          aria-label="Facility A runway rises from 4 days to 14.4 days after redistribution"
        >
          <div className="proof-bar-row">
            <span>Without MediLoom (Facility A)</span>
            <div className="proof-bar-track">
              <div className="proof-bar-fill proof-bar-risk" />
            </div>
            <strong>4.0d stockout</strong>
          </div>
          <div className="proof-bar-row">
            <span>After FEFO Redistribution</span>
            <div className="proof-bar-track">
              <div className="proof-bar-fill proof-bar-safe" />
            </div>
            <strong>14.4d stabilized</strong>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Render comparative stockout runway proof band and closing call to action. */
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
        <p className="landing-footer-headline">
          Start preventing stockouts.{' '}
          <a
            href="/app/overview"
            className="landing-inline-cta"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/app/overview');
            }}
          >
            {copy.heroCta} →
          </a>
        </p>
        <p className="landing-footer-meta">
          Deterministic supply engines + grounded Gemini 2.5 narratives. No patient data stored.
        </p>
      </footer>
    </>
  );
}
