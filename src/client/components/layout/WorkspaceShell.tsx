/**
 * Multi-page product workspace shell with Gemini-style rail, unified topbar, and focus management.
 * Collaborators: WorkspaceNav.tsx, BrandLogo.tsx, src/client/config/nav.ts
 * Governs: ACCESSIBILITY.md › Landmarks and Focus Management
 */
import { useEffect, useRef, useState, type JSX, type ReactNode } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import { SHELL_COPY } from '../../config/labels.js';
import { getNavLabel, WORKSPACE_NAV } from '../../config/nav.js';
import type { AppRoute } from '../../lib/router.js';
import { BrandLogo } from './BrandLogo.js';
import { MobileTabBar } from './MobileTabBar.js';
import { SidebarNav } from './WorkspaceNav.js';

/** Props for WorkspaceShell layout wrapper. */
export interface WorkspaceShellProps {
  readonly route: Exclude<AppRoute, '/'>;
  readonly locale: Locale;
  readonly engineStatusText: string;
  readonly onToggleLocale: () => void;
  readonly onNavigate: (route: AppRoute) => void;
  readonly children: ReactNode;
}

function resolveBreadcrumbLabel(route: Exclude<AppRoute, '/'>, locale: Locale): string {
  for (const item of WORKSPACE_NAV) {
    if (item.to === route) {
      return getNavLabel(item, locale);
    }
  }
  return '';
}

function WorkspaceTopbar({
  route,
  locale,
  brandTitle,
  engineStatusText,
  switchLanguageCompact,
  onNavigate,
  onToggleLocale,
}: {
  readonly route: Exclude<AppRoute, '/'>;
  readonly locale: Locale;
  readonly brandTitle: string;
  readonly engineStatusText: string;
  readonly switchLanguageCompact: string;
  readonly onNavigate: (route: AppRoute) => void;
  readonly onToggleLocale: () => void;
}): JSX.Element {
  const moduleLabel = resolveBreadcrumbLabel(route, locale);

  return (
    <header className="ws-topbar">
      <div className="ws-topbar-left">
        <a
          href="/"
          className="ws-topbar-mobile-brand"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
        >
          <BrandLogo size={26} />
          <span className="ws-brand-text">{brandTitle}</span>
        </a>
        <div className="ws-breadcrumb" aria-label="Current workspace module">
          <span className="ws-crumb-root">{brandTitle}</span>
          <span className="ws-crumb-sep" aria-hidden="true">
            /
          </span>
          <span className="ws-crumb-current">{moduleLabel}</span>
        </div>
      </div>
      <div className="ws-topbar-right">
        <span className="ws-live-badge" role="status" aria-live="polite">
          <span className="ws-live-dot" aria-hidden="true" />
          <span>{engineStatusText}</span>
        </span>
        <button
          type="button"
          className="ws-mobile-lang-btn"
          lang={locale === 'en' ? 'hi' : 'en'}
          onClick={onToggleLocale}
        >
          {switchLanguageCompact}
        </button>
      </div>
    </header>
  );
}

/** Render workspace navigation chrome wrapping the active feature page. */
export function WorkspaceShell({
  route,
  locale,
  engineStatusText,
  onToggleLocale,
  onNavigate,
  children,
}: WorkspaceShellProps): JSX.Element {
  const copy = SHELL_COPY[locale];
  const [collapsed, setCollapsed] = useState(false);
  const mainRef = useRef<HTMLElement | null>(null);
  const firstMount = useRef(true);

  useEffect(() => {
    if (firstMount.current) {
      firstMount.current = false;
      return;
    }
    mainRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [route]);

  return (
    <div className="ws-layout">
      <a className="skip-link" href="#ws-main">
        {copy.skipToMain}
      </a>
      <SidebarNav
        route={route}
        locale={locale}
        collapsed={collapsed}
        onToggleCollapse={() => {
          setCollapsed((prev) => !prev);
        }}
        onNavigate={onNavigate}
        onToggleLocale={onToggleLocale}
      />
      <div className="ws-content-col">
        <WorkspaceTopbar
          route={route}
          locale={locale}
          brandTitle={copy.brandTitle}
          engineStatusText={engineStatusText}
          switchLanguageCompact={copy.switchLanguageCompact}
          onNavigate={onNavigate}
          onToggleLocale={onToggleLocale}
        />
        <main id="ws-main" ref={mainRef} tabIndex={-1} className="ws-main">
          {children}
        </main>
      </div>
      <MobileTabBar route={route} locale={locale} onNavigate={onNavigate} />
    </div>
  );
}
