/**
 * Multi-page product workspace shell with collapsible desktop sidebar and mobile bottom tab bar.
 * Moves focus to the main region on route change for accessible screen-reader navigation.
 * Collaborators: src/client/config/nav.ts, src/client/lib/router.ts
 * Governs: ACCESSIBILITY.md › Landmarks and Focus Management
 */
import { useEffect, useRef, useState, type JSX, type ReactNode } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import { SHELL_COPY } from '../../config/labels.js';
import type { AppRoute } from '../../lib/router.js';
import { MobileTabBar, SidebarNav } from './WorkspaceNav.js';

/** Props for WorkspaceShell layout wrapper. */
export interface WorkspaceShellProps {
  readonly route: Exclude<AppRoute, '/'>;
  readonly locale: Locale;
  readonly engineStatusText: string;
  readonly onToggleLocale: () => void;
  readonly onNavigate: (route: AppRoute) => void;
  readonly children: ReactNode;
}

function MobileTopbar({
  brandTitle,
  engineStatusText,
  locale,
  switchLanguageCompact,
  onNavigate,
  onToggleLocale,
}: {
  readonly brandTitle: string;
  readonly engineStatusText: string;
  readonly locale: Locale;
  readonly switchLanguageCompact: string;
  readonly onNavigate: (route: AppRoute) => void;
  readonly onToggleLocale: () => void;
}): JSX.Element {
  return (
    <header className="ws-mobile-topbar">
      <a
        href="/"
        className="ws-brand-link"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('/');
        }}
      >
        <span className="brand-mark" aria-hidden="true">
          ML
        </span>
        <span className="ws-brand-text">{brandTitle}</span>
      </a>
      <div className="ws-topbar-right">
        <span className="status-pill" role="status" aria-live="polite">
          {engineStatusText}
        </span>
        <button
          type="button"
          className="locale-button"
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
        <MobileTopbar
          brandTitle={copy.brandTitle}
          engineStatusText={engineStatusText}
          locale={locale}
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
