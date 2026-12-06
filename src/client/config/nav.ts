/**
 * Navigation metadata for MediLoom's five dedicated workspace feature pages.
 * Defines labels (English & Hindi), short mobile tab labels, and crisp SVG path data.
 * Collaborators: src/client/components/layout/WorkspaceShell.tsx, src/client/lib/router.ts
 * Governs: ACCESSIBILITY.md › Navigation Landmarks
 */
import type { Locale } from '../../shared/types/contracts.js';
import type { AppRoute } from '../lib/router.js';

/** Workspace sidebar and mobile tab-bar item definition. */
export interface WorkspaceNavItem {
  readonly to: Exclude<AppRoute, '/'>;
  readonly labelEn: string;
  readonly labelHi: string;
  readonly shortEn: string;
  readonly shortHi: string;
  readonly iconPath: string;
}

/** Primary product pages in daily pharmacy & coordinator workflow order. */
export const WORKSPACE_NAV: readonly WorkspaceNavItem[] = [
  {
    to: '/app/overview',
    labelEn: 'Overview',
    labelHi: 'सारांश',
    shortEn: 'Overview',
    shortHi: 'सारांश',
    iconPath: 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z',
  },
  {
    to: '/app/stockout',
    labelEn: 'Stockouts',
    labelHi: 'स्टॉक कमी',
    shortEn: 'Stock',
    shortHi: 'स्टॉक',
    iconPath: 'M3 17l6-6 4 4 8-8v5h2V3h-9v2h5.59L13 11.59l-4-4-7 7L3 17z',
  },
  {
    to: '/app/expiry',
    labelEn: 'Expiry FEFO',
    labelHi: 'समाप्ति FEFO',
    shortEn: 'Expiry',
    shortHi: 'समाप्ति',
    iconPath: 'M12 2a10 10 0 1010 10A10 10 0 0012 2zm1 11h-5v-2h3V6h2v7z',
  },
  {
    to: '/app/redistribution',
    labelEn: 'Redistribution',
    labelHi: 'पुनर्वितरण',
    shortEn: 'Transfer',
    shortHi: 'ट्रांसफर',
    iconPath: 'M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z',
  },
  {
    to: '/app/procurement',
    labelEn: 'Procurement',
    labelHi: 'क्रय योजना',
    shortEn: 'Orders',
    shortHi: 'ऑर्डर',
    iconPath:
      'M7 18a2 2 0 102 2 2 2 0 00-2-2zm10 0a2 2 0 102 2 2 2 0 00-2-2zM7.16 14.26l.03-.12L8.1 12h7.45a2 2 0 001.75-1.03l3.58-6.49-1.74-.96-3.59 6.48H8.53L4.27 2H1v2h2l3.6 7.59-1.35 2.44A2 2 0 007 17h12v-2H7.42a.25.25 0 01-.26-.24z',
  },
];

/** Resolve localized label for a workspace navigation item. */
export function getNavLabel(item: WorkspaceNavItem, locale: Locale, compact = false): string {
  if (compact) {
    return locale === 'hi' ? item.shortHi : item.shortEn;
  }
  return locale === 'hi' ? item.labelHi : item.labelEn;
}
