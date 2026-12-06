/**
 * Lightweight History API client router enabling dedicated multi-page routes without extra bundle weight.
 * Supports landing page (/), feature workspace routes (/app/*), and browser back/forward navigation.
 * Collaborators: src/client/App.tsx, src/client/components/layout/WorkspaceShell.tsx
 * Governs: EFFICIENCY.md › Zero Bloat Routing, ACCESSIBILITY.md › Focus on Route Change
 */
import { useCallback, useEffect, useState } from 'react';

/** Supported top-level application route paths. */
export type AppRoute =
  | '/'
  | '/app/overview'
  | '/app/stockout'
  | '/app/expiry'
  | '/app/redistribution'
  | '/app/procurement';

const ROUTE_LOOKUP: Readonly<Record<string, AppRoute>> = {
  '/': '/',
  '/app': '/app/overview',
  '/app/': '/app/overview',
  '/app/overview': '/app/overview',
  '/app/stockout': '/app/stockout',
  '/app/expiry': '/app/expiry',
  '/app/redistribution': '/app/redistribution',
  '/app/procurement': '/app/procurement',
};

/** Normalize any window pathname to a valid MediLoom AppRoute. */
export function resolveRoute(pathname: string): AppRoute {
  return ROUTE_LOOKUP[pathname] ?? '/';
}

/** Navigate programmatically via History API and notify active listeners. */
export function navigateTo(route: AppRoute): void {
  if (window.location.pathname === route) {
    return;
  }
  window.history.pushState(null, '', route);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

/** React hook tracking the current MediLoom route and providing navigate callback. */
export function useAppRoute(): {
  readonly route: AppRoute;
  readonly navigate: (to: AppRoute) => void;
} {
  const [route, setRoute] = useState<AppRoute>(() => resolveRoute(window.location.pathname));

  useEffect(() => {
    const sync = (): void => {
      setRoute(resolveRoute(window.location.pathname));
    };
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('popstate', sync);
    };
  }, []);

  const navigate = useCallback((to: AppRoute) => {
    navigateTo(to);
  }, []);

  return { route, navigate };
}
