/**
 * Architectural Landing Page at / introducing MediLoom's clinical supply platform.
 * Uses cool mineral slate canvas, custom cluster telemetry graphic, and direct module entry.
 * Collaborators: BrandLogo.tsx, LandingProofBand.tsx, src/client/config/labels.ts
 * Governs: ACCESSIBILITY.md › Landmarks, PROBLEM_ALIGNMENT.md › Core Concept
 */
import type { JSX } from 'react';
import type { Locale } from '../../shared/types/contracts.js';
import { BrandLogo } from '../components/layout/BrandLogo.js';
import { HeroTelemetryPanel } from '../components/layout/HeroTelemetryPanel.js';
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

const CAPABILITIES = [
  {
    title: 'Predict runway early',
    body: 'Combines daily clinic burn with surge and monsoon multipliers to flag sub-5-day stockouts ahead of empty counters.',
    metric: 'Facility A Medicine X: 4.0 days remaining',
    route: '/app/stockout' as AppRoute,
  },
  {
    title: 'Rescue near-expiry lots',
    body: 'Pairs surplus warehouse lots approaching expiry with deficit pharmacies while keeping a 10-day donor buffer and cold-chain gate.',
    metric: '13 units matched from Facility B before expiry',
    route: '/app/expiry' as AppRoute,
  },
  {
    title: 'Order net shortfalls only',
    body: 'Credits approved inbound transfers before calculating vendor reorder quantities, reducing emergency spend and wastage.',
    metric: '100% auditable deterministic baseline',
    route: '/app/procurement' as AppRoute,
  },
] as const;

function LandingTopBar({
  copy,
  locale,
  engineStatusText,
  onToggleLocale,
  onNavigate,
}: LandingPageProps & { readonly copy: UiCopy }): JSX.Element {
  const nextLang = locale === 'en' ? 'hi' : 'en';
  return (
    <header className="landing-topbar landing-container">
      <a
        href="/"
        className="landing-brand"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('/');
        }}
      >
        <BrandLogo size={30} />
        <span className="landing-wordmark">{copy.brandTitle}</span>
      </a>
      <div className="landing-top-actions">
        <span className="landing-status-chip" role="status" aria-live="polite">
          <span className="ws-live-dot" aria-hidden="true" />
          <span>{engineStatusText}</span>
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

function LandingCapabilitiesSection({
  copy,
  onNavigate,
}: {
  readonly copy: UiCopy;
  readonly onNavigate: (r: AppRoute) => void;
}): JSX.Element {
  return (
    <section className="landing-section landing-container" aria-labelledby="how-heading">
      <h2 id="how-heading" className="landing-section-title">
        {copy.howTitle}
      </h2>
      <div className="landing-cap-grid">
        {CAPABILITIES.map((cap) => (
          <a
            key={cap.title}
            href={cap.route}
            className="landing-cap-card"
            onClick={(e) => {
              e.preventDefault();
              onNavigate(cap.route);
            }}
          >
            <h3>{cap.title}</h3>
            <p>{cap.body}</p>
            <span className="cap-metric">{cap.metric}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

/** Render MediLoom's architectural landing page and entry into the workspace. */
export function LandingPage(props: LandingPageProps): JSX.Element {
  const copy = SHELL_COPY[props.locale];
  return (
    <div className="landing-root">
      <a className="skip-link" href="#how-heading">
        {copy.skipToMain}
      </a>
      <LandingTopBar {...props} copy={copy} />
      <main id="landing-main">
        <section className="landing-hero-band" aria-labelledby="landing-h1">
          <div className="landing-container landing-hero-grid">
            <div className="landing-hero-copy">
              <h1 id="landing-h1">
                {copy.heroHeadline} {copy.heroHighlight}
              </h1>
              <p className="landing-lead">{copy.heroSubhead}</p>
              <div className="landing-cta-row">
                <a
                  href="/app/overview"
                  className="landing-primary-btn"
                  onClick={(e) => {
                    e.preventDefault();
                    props.onNavigate('/app/overview');
                  }}
                >
                  {copy.heroCta}
                </a>
                <a
                  href="/app/redistribution"
                  className="landing-ghost-btn"
                  onClick={(e) => {
                    e.preventDefault();
                    props.onNavigate('/app/redistribution');
                  }}
                >
                  Explore Redistribution
                </a>
              </div>
            </div>
            <HeroTelemetryPanel onNavigate={props.onNavigate} />
          </div>
        </section>
        <LandingCapabilitiesSection copy={copy} onNavigate={props.onNavigate} />
        <LandingProofFooter copy={copy} onNavigate={props.onNavigate} />
      </main>
    </div>
  );
}
