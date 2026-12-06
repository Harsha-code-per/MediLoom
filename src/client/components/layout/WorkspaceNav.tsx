/**
 * Collapsible Gemini-style hover-morph navigation sidebar for MediLoom's desktop workspace.
 * Collaborators: src/client/config/nav.ts, BrandLogo.tsx, WorkspaceShell.tsx
 * Governs: ACCESSIBILITY.md › Keyboard Navigation and Landmarks
 */
import type { JSX } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import { SHELL_COPY } from '../../config/labels.js';
import { getNavLabel, WORKSPACE_NAV, type WorkspaceNavItem } from '../../config/nav.js';
import type { AppRoute } from '../../lib/router.js';
import { BrandLogo, HomeIcon, SidebarToggleIcon } from './BrandLogo.js';

function SidebarNavItem({
  item,
  active,
  collapsed,
  locale,
  onNavigate,
}: {
  readonly item: WorkspaceNavItem;
  readonly active: boolean;
  readonly collapsed: boolean;
  readonly locale: Locale;
  readonly onNavigate: (route: AppRoute) => void;
}): JSX.Element {
  const label = getNavLabel(item, locale);
  return (
    <a
      href={item.to}
      aria-current={active ? 'page' : undefined}
      aria-label={collapsed ? label : undefined}
      title={collapsed ? label : undefined}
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

function CollapsedHeaderToggle({ onExpand }: { readonly onExpand: () => void }): JSX.Element {
  return (
    <div className="ws-sidebar-top ws-sidebar-top-collapsed">
      <button
        type="button"
        className="ws-rail-logo-toggle"
        aria-label="Expand sidebar"
        aria-expanded={false}
        aria-controls="workspace-sidebar"
        title="Expand sidebar"
        onClick={onExpand}
      >
        <span className="ws-rail-logo-default">
          <BrandLogo size={32} />
        </span>
        <span className="ws-rail-logo-hover">
          <SidebarToggleIcon open />
        </span>
      </button>
    </div>
  );
}

function SidebarHeader({
  brandTitle,
  backToHome,
  collapsed,
  onToggleCollapse,
  onNavigate,
}: {
  readonly brandTitle: string;
  readonly backToHome: string;
  readonly collapsed: boolean;
  readonly onToggleCollapse: () => void;
  readonly onNavigate: (route: AppRoute) => void;
}): JSX.Element {
  if (collapsed) {
    return <CollapsedHeaderToggle onExpand={onToggleCollapse} />;
  }
  return (
    <div className="ws-sidebar-top">
      <a
        href="/"
        className="ws-brand-link"
        title={backToHome}
        onClick={(e) => {
          e.preventDefault();
          onNavigate('/');
        }}
      >
        <BrandLogo size={30} />
        <span className="ws-brand-text">{brandTitle}</span>
      </a>
      <button
        type="button"
        className="ws-collapse-btn"
        aria-label="Collapse sidebar"
        aria-expanded
        aria-controls="workspace-sidebar"
        title="Collapse sidebar"
        onClick={onToggleCollapse}
      >
        <SidebarToggleIcon open={false} />
      </button>
    </div>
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

/** Render collapsible desktop sidebar with hover-morph logo toggle, module links, and footer controls. */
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
        backToHome={copy.backToHome}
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
        <a
          href="/"
          className={collapsed ? 'ws-nav-item ws-nav-item-rail' : 'ws-nav-item'}
          aria-label={collapsed ? copy.backToHome : undefined}
          title={copy.backToHome}
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
        >
          <HomeIcon />
          {!collapsed ? <span>{copy.backToHome}</span> : null}
        </a>
        <button
          type="button"
          className="ws-lang-btn"
          lang={locale === 'en' ? 'hi' : 'en'}
          title={copy.switchLanguageLabel}
          onClick={onToggleLocale}
        >
          {collapsed ? copy.switchLanguageCompact : copy.switchLanguageLabel}
        </button>
      </div>
    </aside>
  );
}
