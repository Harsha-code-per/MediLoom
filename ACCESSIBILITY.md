# Accessibility — MediLoom

## Built-In Standards (WCAG 2.2 AA)

- **Semantic Landmarks (`src/client/components/layout/AppShell.tsx`):** Skip-to-main link, `<header>`, `<main id="main-workspace" tabIndex={-1}>`, `<footer>`, and one `<h1>` per screen.
- **Language Identification (`src/client/hooks/use-locale.ts`):** Synchronizes `<html lang="en|hi">` and marks the language switch button with the target `lang` attribute.
- **Live Regions & Touch Targets (`src/client/App.tsx`, `src/client/styles/base.css`):** `role="status"` and `aria-live="polite"` announce readiness updates; interactive controls enforce `min-height: 44px` and a `3px` `:focus-visible` ring.
- **Reduced Motion (`src/client/styles/base.css`):** Respects `@media (prefers-reduced-motion: reduce)`.
- **Automated Gate (`e2e/app.spec.ts`):** `@axe-core/playwright` runs with `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa` tags on desktop and mobile viewports.
