# Code Quality — MediLoom

## Engineering Standards

- **Conventional Layers:** `config/`, `types/`, `lib/`, `middleware/`, `services/`, `features/<domain>/`, `hooks/`, `components/` (`docs/DECISIONS.md` › ADR-001).
- **Complexity Limits (enforced via `eslint.config.js`):**
  - Cyclomatic complexity `<= 8`
  - Cognitive complexity (`eslint-plugin-sonarjs`) `<= 15`
  - Max nesting depth `<= 3`
  - Max parameters `<= 3`
  - Max lines per function `<= 30` (`<= 60` for React components)
  - Max lines per file `<= 200`
  - Zero `any`, zero `eslint-disable`, zero raw `console.*` outside `src/server/lib/logger.ts`.
- **Single Source of Truth:** All domain and transport shapes derive from Zod contracts in `src/shared/types/contracts.ts`.

## Code Map

- `src/server/config/` — validated env (`env.ts`), limits (`limits.ts`), HTTP status map (`http.ts`), CSP policy (`security-policy.ts`)
- `src/server/types/ports.ts` — domain port interfaces (`AiInsightPort`, `TransferRepository`, `ClockPort`)
- `src/server/lib/` — `AppError` (`errors.ts`), structured JSON logger (`logger.ts`), LRU cache (`cache.ts`), timeout fetch (`fetch-json.ts`)
- `src/server/middleware/` — security headers, same-origin guard, IP rate limiter, bounded Zod validator, error handler
- `src/server/services/` — adapter implementations (`repository/memory-repo.ts`, AI providers in feature build)
- `src/server/features/` — isolated domain feature slices (`health/`, expanding to `stockout/`, `expiry/`, `redistribution/`, `procurement/`, `intelligence/`)
- `src/client/` — `config/`, `types/`, `lib/`, `hooks/`, `components/`

## Measured Audit

| Metric                        | Value                                                         | Source                  |
| ----------------------------- | ------------------------------------------------------------- | ----------------------- |
| Source files / LOC            | 26 files, 941 LOC (avg 36.2, max 65)                          | `repo-metrics.py`       |
| Module headers / export JSDoc | 100% headers, 1.69 JSDoc per export                           | `repo-metrics.py`       |
| Type / lint escape hatches    | 0 `any`, 0 `eslint-disable`, 0 warnings                       | `npm run lint`          |
| Unit + integration coverage   | 100% lines (187/187), 100% functions (53/53), 90.42% branches | `npm run test:coverage` |
| E2E & WCAG 2.2 AA             | 4/4 passed (Desktop Chrome + Pixel 7, 0 axe violations)       | `npm run test:e2e`      |
| Production vulnerabilities    | 0 vulnerabilities                                             | `npm audit --omit=dev`  |
| Structural & craft audit      | 0 findings across 27 source and 5 test files                  | `npm run audit:cq`      |
