/**
 * Editorial Landing Page at / introducing MediLoom's predictive rescue workflow.
 * Keeps the landing experience focused and distinct from the multi-page product workbench.
 * Collaborators: src/client/config/labels.ts, src/client/lib/router.ts
 * Governs: ACCESSIBILITY.md › Landmarks, PROBLEM_ALIGNMENT.md › Core Concept
 */
import type { JSX } from 'react';
import type { Locale } from '../../shared/types/contracts.js';
import { LandingProofFooter } from '../components/layout/LandingProofBand.js';
import { SHELL_COPY, type UiCopy } from '../config/labels.js';
import type { AppRoute } from '../lib/router.js';

/** Props for LandingPage component. */
export interface LandingPageProps {
  readonly locale: Locale;
  readonly engineStatusText: string;
  readonly onToggleLocale: () => void;
  readonly onNavigate: (route: AppRoute) => void;
}

const HOW_STEPS = [
  {
    num: '01',
    title: 'Predict runway early',
    body: 'Combines daily burn with surge or monsoon multipliers to flag sub-5-day stockouts before empty shelves.',
    previewLabel: 'Facility A · Medicine X',
    previewMetric: '4.0d cover → Critical',
  },
  {
    num: '02',
    title: 'Rescue near-expiry stock',
    body: 'Pairs expiring hub surplus to deficit clinics while preserving a 10-day donor buffer and cold-chain safety.',
    previewLabel: 'Facility B → Facility A',
    previewMetric: '+13 units matched',
  },
  {
    num: '03',
    title: 'Order net shortfalls only',
    body: 'Credits inbound transfers before computing supplier reorder points, cutting emergency spend and waste.',
    previewLabel: 'Gemini + Engine Brief',
    previewMetric: '100% grounded math',
  },
] as const;

function HeroDispatchCard(): JSX.Element {
  return (
    <div className="landing-dispatch-card" aria-hidden="true">
      <div className="dispatch-card-head">
        <span className="dispatch-eyebrow">Live Equilibrium Preview</span>
        <span className="dispatch-badge">13u Rescued</span>
      </div>
      <div className="dispatch-row dispatch-row-critical">
        <div>
          <strong>Facility A · Medicine X</strong>
          <span>5 units on hand · 1.25/day</span>
        </div>
        <span className="dispatch-tag dispatch-tag-critical">4d left</span>
      </div>
      <div className="dispatch-arrow-row">↑ Redistribute +13 units from expiring hub lot</div>
      <div className="dispatch-row dispatch-row-surplus">
        <div>
          <strong>Facility B · Regional Hub</strong>
          <span>100 units · Expires in 22d</span>
        </div>
        <span className="dispatch-tag dispatch-tag-safe">14.4d stabilized</span>
      </div>
    </div>
  );
}

function LandingTopBar({
  copy,
  locale,
  engineStatusText,
  onToggleLocale,
  onNavigate,
}: LandingPageProps & { readonly copy: UiCopy }): JSX.Element {
  const nextLang = locale === 'en' ? 'hi' : 'en';
  return (
    <header className="landing-topbar">
      <span className="landing-wordmark">
        {copy.brandTitle}
        <span className="wordmark-dot">.</span>
      </span>
      <div className="landing-top-actions">
        <span className="landing-status-chip" role="status" aria-live="polite">
          {engineStatusText}
        </span>
        <button type="button" className="landing-lang-btn" lang={nextLang} onClick={onToggleLocale}>
          {copy.switchLanguageCompact}
        </button>
        <a
          href="/app/overview"
          className="landing-nav-cta"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/app/overview');
          }}
        >
          {copy.heroCta}
        </a>
      </div>
    </header>
  );
}

function LandingHeroCopy({
  copy,
  onNavigate,
}: {
  readonly copy: UiCopy;
  readonly onNavigate: (r: AppRoute) => void;
}): JSX.Element {
  return (
    <div className="landing-hero-copy">
      <h1 id="landing-h1">
        <span className="hero-big-num">{copy.heroStatNumber}</span>
        <span className="hero-stat-unit">{copy.heroStatUnit}</span>
        <span className="hero-main-line">{copy.heroHeadline}</span>
        <span className="hero-highlight-pill">{copy.heroHighlight}</span>
      </h1>
      <p className="landing-lead">{copy.heroSubhead}</p>
      <div className="landing-cta-row">
        <a
          href="/app/overview"
          className="landing-primary-btn"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/app/overview');
          }}
        >
          {copy.heroCta} →
        </a>
        <a
          href="/app/redistribution"
          className="landing-ghost-btn"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/app/redistribution');
          }}
        >
          Redistribution Hub
        </a>
      </div>
    </div>
  );
}

function LandingStepsSection({ copy }: { readonly copy: UiCopy }): JSX.Element {
  return (
    <section className="landing-section landing-container" aria-labelledby="how-heading">
      <h2 id="how-heading" className="landing-section-title">
        {copy.howTitle}
      </h2>
      <ol className="landing-steps-grid">
        {HOW_STEPS.map((step) => (
          <li key={step.num} className="landing-step-card">
            <span className="step-index" aria-hidden="true">
              {step.num}
            </span>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
            <div className="step-mini-proof">
              <span>{step.previewLabel}</span>
              <strong>{step.previewMetric}</strong>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Render MediLoom's editorial landing page with clear entry into the multi-page product. */
export function LandingPage(props: LandingPageProps): JSX.Element {
  const copy = SHELL_COPY[props.locale];
  return (
    <div className="landing-root">
      <a className="skip-link" href="#how-heading">
        {copy.skipToMain}
      </a>
      <section className="landing-hero-band" aria-labelledby="landing-h1">
        <div className="landing-container">
          <LandingTopBar {...props} copy={copy} />
          <div className="landing-hero-grid">
            <LandingHeroCopy copy={copy} onNavigate={props.onNavigate} />
            <HeroDispatchCard />
          </div>
        </div>
      </section>
      <main id="main-landing" tabIndex={-1}>
        <LandingStepsSection copy={copy} />
        <LandingProofFooter copy={copy} onNavigate={props.onNavigate} />
      </main>
    </div>
  );
}
