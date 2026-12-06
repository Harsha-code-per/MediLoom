# Accessibility — MediLoom

## Built-In Standards (WCAG 2.2 AA)

- **Semantic Landmarks (`src/client/pages/LandingPage.tsx`, `src/client/components/layout/WorkspaceShell.tsx`):** Skip-to-main links (`#how-heading` on `/`, `#ws-main` inside workspace modules), `<header>`, `<nav>`, `<main tabIndex={-1}>`, `<footer>`, and one `<h1>` per route.
- **Focus Management (`src/client/components/layout/WorkspaceShell.tsx`, `DecisionVerdictCard.tsx`):** Route transitions focus `#ws-main` (`tabIndex={-1}`) for screen-reader continuity, collapsible sidebar toggles expose `aria-expanded` and `aria-controls`, and error summaries link directly to invalid inputs (`href="#ward-alert-input"`).
- **Native Controls & Touch Targets (`ContextBar.tsx`, `WardAlertTriage.tsx`, `base.css`):** Radios use `<fieldset>` + `<legend>`, all controls use native `<button>`/`<a>`/`<input>` with `min-height: 44px` and `3px` `:focus-visible` outline, and forms use `noValidate` with `aria-invalid`, `aria-describedby`, and `role="alert"`.
- **Never Color Alone (`InventoryMatrix.tsx`, `RunwayChartSvg.tsx`, `ExpiryHeatmap.tsx`):** Statuses combine semantic color badges, text labels (`Critical`, `Watch`, `Healthy`), `<meter>` elements, and distinct SVG `strokeDasharray` patterns.
- **Bilingual & Reflow Support (`use-locale.ts`, `base.css`):** Synchronizes `<html lang="en|hi">` with self-hosted Devanagari font support, honors `prefers-reduced-motion: reduce`, and reflows tables cleanly below `720px` so `scrollWidth <= innerWidth` even at `320px`.
- **Automated Gate (`e2e/app.spec.ts`):** Verified with `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`) in English and Hindi on Desktop Chrome and Pixel 7 mobile with 0 violations.
