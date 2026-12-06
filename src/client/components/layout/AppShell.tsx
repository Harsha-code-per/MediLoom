/**
 * Accessible application shell providing landmarks, skip navigation, and language switching.
 * Enforces semantic header/main/footer hierarchy and 44px touch targets.
 * Collaborators: src/client/config/labels.ts, src/client/styles/base.css
 * Governs: ACCESSIBILITY.md › Landmarks and Keyboard Navigation
 */
import type { JSX, ReactNode } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import { SHELL_COPY } from '../../config/labels.js';

/** Props for the top-level MediLoom layout shell. */
export interface AppShellProps {
  readonly locale: Locale;
  readonly onToggleLocale: () => void;
  readonly children: ReactNode;
}

/** Render accessible landmark shell with skip link, header, main, and privacy footer. */
export function AppShell({ locale, onToggleLocale, children }: AppShellProps): JSX.Element {
  const copy = SHELL_COPY[locale];
  const nextLang = locale === 'en' ? 'hi' : 'en';

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-workspace">
        {copy.skipToMain}
      </a>
      <header className="site-header">
        <div className="brand-block">
          <span className="brand-mark" aria-hidden="true">
            ML
          </span>
          <div>
            <p className="brand-title">{copy.brandTitle}</p>
            <p className="brand-subtitle">{copy.brandTagline}</p>
          </div>
        </div>
        <button type="button" className="locale-button" lang={nextLang} onClick={onToggleLocale}>
          {copy.switchLanguageLabel}
        </button>
      </header>
      <main id="main-workspace" tabIndex={-1} className="main-workspace">
        {children}
      </main>
      <footer className="site-footer">
        <p>MediLoom — Deterministic Supply Engine + Grounded Gemini Decision Intelligence</p>
      </footer>
    </div>
  );
}
