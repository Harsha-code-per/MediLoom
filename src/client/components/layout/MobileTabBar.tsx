/**
 * Fixed mobile bottom tab navigation across MediLoom's five dedicated workspace modules.
 * Collaborators: src/client/config/nav.ts, WorkspaceShell.tsx
 * Governs: ACCESSIBILITY.md › Mobile Navigation & Touch Targets
 */
import type { JSX } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import { getNavLabel, WORKSPACE_NAV } from '../../config/nav.js';
import type { AppRoute } from '../../lib/router.js';

/** Render mobile bottom tab bar across all five workspace modules. */
export function MobileTabBar({
  route,
  locale,
  onNavigate,
}: {
  readonly route: Exclude<AppRoute, '/'>;
  readonly locale: Locale;
  readonly onNavigate: (route: AppRoute) => void;
}): JSX.Element {
  return (
    <nav aria-label="Mobile workspace navigation" className="ws-mobile-tabs">
      {WORKSPACE_NAV.map((item) => {
        const active = item.to === route;
        return (
          <a
            key={item.to}
            href={item.to}
            aria-current={active ? 'page' : undefined}
            className={active ? 'ws-tab-link ws-tab-link-active' : 'ws-tab-link'}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(item.to);
            }}
          >
            <svg viewBox="0 0 24 24" className="ws-tab-icon" aria-hidden="true">
              <path d={item.iconPath} fill="currentColor" />
            </svg>
            <span>{getNavLabel(item, locale, true)}</span>
          </a>
        );
      })}
    </nav>
  );
}
