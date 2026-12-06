/**
 * MediLoom woven geometric brand emblem and sidebar panel vector controls.
 * Shared across LandingPage, WorkspaceNav (expanded + collapsed hover-morph), and MobileTopbar.
 * Collaborators: src/client/components/layout/WorkspaceNav.tsx, src/client/pages/LandingPage.tsx
 * Governs: ACCESSIBILITY.md › Vector Icons & Focus Controls
 */
import type { JSX } from 'react';

/** Woven medical supply cross mark representing connected inter-facility logistics. */
export function BrandLogo({ size = 28 }: { readonly size?: number }): JSX.Element {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className="ml-brand-svg"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#0B4F4A" />
      <path d="M14 7.5a2 2 0 0 1 4 0v17a2 2 0 0 1-4 0v-17Z" fill="#F8FAFC" />
      <path d="M7.5 14a2 2 0 0 0 0 4h17a2 2 0 0 0 0-4h-17Z" fill="#5EEAD4" />
      <circle cx="16" cy="16" r="2.2" fill="#0B4F4A" />
    </svg>
  );
}

/** Crisp architectural left-panel vector toggle icon for expanding or collapsing the rail. */
export function SidebarToggleIcon({ open }: { readonly open: boolean }): JSX.Element {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M9 4v16" />
      {open ? <path d="m14 9 3 3-3 3" /> : <path d="m16 9-3 3 3 3" />}
    </svg>
  );
}

/** Clean home navigation vector icon for returning to the product landing view. */
export function HomeIcon(): JSX.Element {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.5" />
    </svg>
  );
}
