/**
 * Navigation components (desktop collapsible sidebar and mobile fixed tab bar) for MediLoom.
 * Collaborators: src/client/config/nav.ts, src/client/components/layout/WorkspaceShell.tsx
 * Governs: ACCESSIBILITY.md › Keyboard Navigation and Landmarks
 */
import type { JSX } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import { SHELL_COPY } from '../../config/labels.js';
import { getNavLabel, WORKSPACE_NAV, type WorkspaceNavItem } from '../../config/nav.js';
import type { AppRoute } from '../../lib/router.js';

interface NavLinkProps {
  readonly item: WorkspaceNavItem;
  readonly active: boolean;
  readonly collapsed: boolean;
  readonly locale: Locale;
  readonly onNavigate: (route: AppRoute) => void;
}

function SidebarNavItem({
  item,
  active,
  collapsed,
  locale,
  onNavigate,
}: NavLinkProps): JSX.Element {
  const label = getNavLabel(item, locale);
  return (
    <a
      href={item.to}
      aria-current={active ? 'page' : undefined}
      aria-label={collapsed ? label : undefined}
      className={active ? 'ws-nav-item ws-nav-item-active' : 'ws-nav-item'}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(item.to);
      }}
    >
      <svg viewBox="0 0 24 24" className="ws-nav-icon" aria-hidden="true">
        <path d={item.iconPath} fill="currentColor" />
      </svg>
      {!collapsed ? <span>{label}</span> : null}
    </a>
  );
}

/** Props for collapsible desktop sidebar navigation. */
export interface SidebarNavProps {
  readonly route: Exclude<AppRoute, '/'>;
  readonly locale: Locale;
  readonly collapsed: boolean;
  readonly onToggleCollapse: () => void;
  readonly onNavigate: (route: AppRoute) => void;
  readonly onToggleLocale: () => void;
}

function SidebarHeader({
  brandTitle,
  collapsed,
  onToggleCollapse,
  onNavigate,
}: {
  readonly brandTitle: string;
  readonly collapsed: boolean;
  readonly onToggleCollapse: () => void;
  readonly onNavigate: (route: AppRoute) => void;
}): JSX.Element {
  return (
    <div className="ws-sidebar-top">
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
        {!collapsed ? <span className="ws-brand-text">{brandTitle}</span> : null}
      </a>
      <button
        type="button"
        className="ws-collapse-btn"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!collapsed}
        aria-controls="workspace-sidebar"
        onClick={onToggleCollapse}
      >
        {collapsed ? '»' : '«'}
      </button>
    </div>
  );
}

/** Render collapsible desktop sidebar with brand link, module links, and language toggle. */
export function SidebarNav({
  route,
  locale,
  collapsed,
  onToggleCollapse,
  onNavigate,
  onToggleLocale,
}: SidebarNavProps): JSX.Element {
  const copy = SHELL_COPY[locale];
  return (
    <aside
      id="workspace-sidebar"
      className={collapsed ? 'ws-sidebar ws-sidebar-collapsed' : 'ws-sidebar'}
    >
      <SidebarHeader
        brandTitle={copy.brandTitle}
        collapsed={collapsed}
        onToggleCollapse={onToggleCollapse}
        onNavigate={onNavigate}
      />
      <nav aria-label="Workspace modules" className="ws-nav-list">
        {WORKSPACE_NAV.map((item) => (
          <SidebarNavItem
            key={item.to}
            item={item}
            active={item.to === route}
            collapsed={collapsed}
            locale={locale}
            onNavigate={onNavigate}
          />
        ))}
      </nav>
      <div className="ws-sidebar-foot">
        <button
          type="button"
          className="ws-lang-btn"
          lang={locale === 'en' ? 'hi' : 'en'}
          onClick={onToggleLocale}
        >
          {collapsed ? copy.switchLanguageCompact : copy.switchLanguageLabel}
        </button>
      </div>
    </aside>
  );
}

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
