# Code Quality — MediLoom

## Engineering Standards

- **Conventional Layers:** `config/`, `types/`, `lib/`, `middleware/`, `services/`, `features/<domain>/`, `hooks/`, `components/` (`docs/DECISIONS.md` › ADR-001).
- **Design Patterns:** Strategy Registry (`features/stockout/strategies/`, `features/expiry/strategies/`, `features/redistribution/strategies/`), Ports & Adapters (`types/ports.ts`, `services/ai/*`, `services/repository/*`), Decorator (`services/ai/cached-provider.ts`), Facade (`features/intelligence/service.ts`), Composition Root (`src/server/index.ts`).
- **Complexity Limits (enforced via `eslint.config.js`):**
  - Cyclomatic complexity `<= 8`
  - Cognitive complexity (`eslint-plugin-sonarjs`) `<= 15`
  - Max nesting depth `<= 3`
  - Max parameters `<= 3`
  - Max lines per function `<= 30` (`<= 60` for React `.tsx` components)
  - Max lines per file `<= 200`
  - Zero `any`, zero `eslint-disable`, zero raw `console.*` outside `src/server/lib/logger.ts`.
- **Single Source of Truth:** All domain and transport shapes derive from Zod v4 contracts (`src/shared/types/contracts.ts`, `src/shared/types/plan-contracts.ts`).

## Code Map

- `src/server/config/` — validated env (`env.ts`), limits (`limits.ts`), HTTP status map (`http.ts`), CSP policy (`security-policy.ts`), context policies (`domain-rules.ts`), fenced AI prompts (`ai-prompts.ts`)
- `src/server/types/ports.ts` — domain port interfaces (`AiInsightPort`, `WardTriagePort`, `TransferRepository`, `ClockPort`)
- `src/server/lib/` — `AppError` (`errors.ts`), structured JSON logger (`logger.ts`), bounded LRU cache (`cache.ts`), timeout fetch (`fetch-json.ts`)
- `src/server/middleware/` — security headers, same-origin guard, IP rate limiter, bounded Zod validator, central error handler
- `src/server/services/` — multi-adapter implementations (`ai/`: Gemini, deterministic fallback, SHA-256 cached decorator, ward triage; `repository/`: in-memory + JSON file)
- `src/server/features/` — `health/`, `stockout/`, `expiry/`, `redistribution/`, `procurement/`, `intelligence/`
- `src/client/` — `config/`, `types/`, `lib/` (`router.ts`, `api-client.ts`), `hooks/`, `pages/` (`LandingPage`, `OverviewPage`, `StockoutPage`, `ExpiryPage`, `RedistributionPage`, `ProcurementPage`), `components/` (multi-page workspace shell, native SVG charts, bilingual English/Hindi UI)

## Measured Audit

| Metric                     | Measured Result                                           | Verification Command                 |
| -------------------------- | --------------------------------------------------------- | ------------------------------------ |
| Source files / LOC         | 85 files, 5,119 LOC (avg 60.2, max 195)                   | `repo-metrics.py .`                  |
| Module headers / JSDoc     | 100% file headers, 1.53 JSDoc per export                  | `repo-metrics.py .`                  |
| Type & lint hygiene        | 0 `any`, 0 `eslint-disable`, 0 errors, 0 warnings         | `npm run lint` & `npm run typecheck` |
| Test coverage              | 96.99% lines, 96.77% functions, 90.51% branches           | `npm run test:coverage`              |
| Structural & craft audit   | 0 findings across 87 source files and 14 test files       | `npm run audit:cq`                   |
| Production vulnerabilities | 0 known vulnerabilities                                   | `npm audit --omit=dev`               |
| E2E & WCAG 2.2 AA          | Desktop Chrome + Pixel 7 mobile passed (0 axe violations) | `npm run test:e2e`                   |
| Repository size & branch   | 1.42 MiB git objects, single `main` branch                | `git count-objects -vH`              |
