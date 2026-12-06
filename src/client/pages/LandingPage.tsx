/**
 * Full-viewport architectural Landing Page at / with GSAP 3D Supply Equilibrium Stage.
 * Keeps opening 100dvh focused exclusively on the hero + 3D cluster; reveals details on scroll.
 * Collaborators: BrandLogo.tsx, Hero3DStage.tsx, use-hero-motion.ts, LandingProofBand.tsx
 * Governs: ACCESSIBILITY.md › Landmarks, PROBLEM_ALIGNMENT.md › Core Concept
 */
import { useEffect, useRef, type JSX } from 'react';
import type { Locale } from '../../shared/types/contracts.js';
import { BrandLogo } from '../components/layout/BrandLogo.js';
import { Hero3DStage } from '../components/layout/Hero3DStage.js';
import { LandingProofFooter } from '../components/layout/LandingProofBand.js';
import { SHELL_COPY, type UiCopy } from '../config/labels.js';
import { mountLandingAnimations } from '../hooks/use-hero-motion.js';
import type { AppRoute } from '../lib/router.js';

/** Props for LandingPage component. */
export interface LandingPageProps {
  readonly locale: Locale;
  readonly engineStatusText: string;
  readonly onToggleLocale: () => void;
  readonly onNavigate: (route: AppRoute) => void;
}

interface CapabilityItem {
  readonly title: string;
  readonly body: string;
  readonly metric: string;
  readonly route: AppRoute;
}

const CAPABILITIES: readonly CapabilityItem[] = [
  {
    title: 'Predict runway early',
    body: 'Combines daily clinic burn with surge and monsoon multipliers to flag sub-5-day stockouts ahead of empty counters.',
    metric: 'Facility A Medicine X: 4.0 days remaining',
    route: '/app/stockout',
  },
  {
    title: 'Rescue near-expiry lots',
    body: 'Pairs surplus warehouse lots approaching expiry with deficit pharmacies while keeping a 10-day donor buffer and cold-chain gate.',
    metric: '13 units matched from Facility B before expiry',
    route: '/app/expiry',
  },
  {
    title: 'Order net shortfalls only',
    body: 'Credits approved inbound transfers before calculating vendor reorder quantities, reducing emergency spend and wastage.',
    metric: '100% auditable deterministic baseline',
    route: '/app/procurement',
  },
];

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

function LandingHeroCopy({
  copy,
  onNavigate,
}: {
  readonly copy: UiCopy;
  readonly onNavigate: (r: AppRoute) => void;
}): JSX.Element {
  return (
    <div className="landing-hero-copy">
      <h1 id="landing-h1" className="hero-entrance">
        {copy.heroHeadline} {copy.heroHighlight}
      </h1>
      <p className="landing-lead hero-entrance">{copy.heroSubhead}</p>
      <div className="landing-cta-row hero-entrance">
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
        <a
          href="/app/redistribution"
          className="landing-ghost-btn"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/app/redistribution');
          }}
        >
          Explore Redistribution
        </a>
      </div>
    </div>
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
            className="landing-cap-card scroll-reveal-card"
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

/** Render MediLoom's full-viewport architectural landing page with GSAP 3D hero diorama. */
export function LandingPage(props: LandingPageProps): JSX.Element {
  const copy = SHELL_COPY[props.locale];
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!rootRef.current) {
      return undefined;
    }
    return mountLandingAnimations(rootRef.current);
  }, []);

  return (
    <div ref={rootRef} className="landing-root">
      <a className="skip-link" href="#how-heading">
        {copy.skipToMain}
      </a>
      <LandingTopBar {...props} copy={copy} />
      <main id="landing-main">
        <section className="landing-hero-band" aria-labelledby="landing-h1">
          <div className="landing-container landing-hero-stage">
            <div className="landing-hero-grid">
              <LandingHeroCopy copy={copy} onNavigate={props.onNavigate} />
              <Hero3DStage onNavigate={props.onNavigate} />
            </div>
            <a className="landing-scroll-cue" href="#how-heading">
              <span>Scroll to see how MediLoom works</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="m6 9 6 6 6-6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        </section>
        <LandingCapabilitiesSection copy={copy} onNavigate={props.onNavigate} />
        <LandingProofFooter copy={copy} onNavigate={props.onNavigate} />
      </main>
    </div>
  );
}
