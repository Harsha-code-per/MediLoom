# MediLoom — Last-Mile Medicine Supply Intelligence

**Prevent essential medicine stockouts before they happen.** MediLoom analyzes facility consumption, expiry horizons, and operational context to predict shortages, surface near-expiry surplus, and coordinate safe inter-facility redistribution.

- **Stack:** TypeScript 5.9, Hono, React 19, Vite, Zod v4 (`jitless`), `@google/genai`, Vitest, Playwright + axe-core
- **License:** MIT

## Contents

1. [Chosen Vertical](#chosen-vertical)
2. [Approach and Logic](#approach-and-logic)
3. [How the Solution Works](#how-the-solution-works)
4. [Assumptions](#assumptions)
5. [Evaluation Map](#evaluation-map)
6. [Engineering Principles](#engineering-principles)
7. [Run Locally & Checks](#run-locally--checks)

## Chosen Vertical

**Hospital & District Pharmacy Supply Operations** — built for Hospital Pharmacy Leads, Rural PHC Medical Officers, and Regional Cold-Chain Coordinators coordinating last-mile essential medicines across connected facilities.

## Approach and Logic

```mermaid
flowchart LR
  U[Facility Inventory + Role/Scenario Context] --> V[Zod Boundary Validation]
  V --> E[Deterministic Supply Engines: Stockout / Expiry / Redistribution / Procurement]
  E --> AI[Gemini Narrative & Ward Alert Triage + LRU Cache]
  AI -->|Timeout or Offline| FB[Deterministic Fallback Narrative]
  AI --> R[Context-Prioritized Decision Plan]
  FB --> R
```

## How the Solution Works

1. **Boundary Validation:** Requests enter through strict same-origin, rate-limit, bounded-JSON, and Zod schema middleware (`src/server/middleware/`).
2. **Deterministic Core:** Pure domain engines compute runway, FEFO expiry risk, constrained transfers, and reorder points before any AI call runs.
3. **Grounded AI Layer:** `@google/genai` explains root causes and parses natural-language ward alerts using only engine-computed facts, with a schema-validated deterministic fallback.

## Assumptions

- Facility inventory updates represent point-in-time batch snapshots across a connected regional cluster.
- Donor facilities preserve a minimum 10-day safety buffer (`LIMITS.MIN_DONOR_BUFFER_DAYS`) before releasing surplus units.
- Replenishment lead times and daily consumption rates can scale dynamically under outbreak surge or monsoon disruption contexts.

## Evaluation Map

| Criterion         | Documentation                                | Key Files                                                                        |
| ----------------- | -------------------------------------------- | -------------------------------------------------------------------------------- |
| Code Quality      | [CODE_QUALITY.md](CODE_QUALITY.md)           | `eslint.config.js`, `src/server/config/`, `src/server/lib/`, `docs/DECISIONS.md` |
| Security          | [SECURITY.md](SECURITY.md)                   | `src/server/config/security-policy.ts`, `src/server/middleware/`                 |
| Efficiency        | [EFFICIENCY.md](EFFICIENCY.md)               | `src/server/lib/cache.ts`, `src/server/app.ts`, `Dockerfile`                     |
| Testing           | [TESTING.md](TESTING.md)                     | `vitest.config.ts`, `tests/`, `e2e/app.spec.ts`                                  |
| Accessibility     | [ACCESSIBILITY.md](ACCESSIBILITY.md)         | `src/client/components/layout/AppShell.tsx`, `src/client/styles/base.css`        |
| Problem Alignment | [PROBLEM_ALIGNMENT.md](PROBLEM_ALIGNMENT.md) | `src/shared/types/contracts.ts`, `src/server/features/`                          |

## Engineering Principles

| Principle              | Implementation                                                                                         | Location                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Single Source of Truth | Shared Zod v4 contracts (`jitless: true`) derive all TS types                                          | `src/shared/types/contracts.ts`                                      |
| Dependency Inversion   | External AI & storage sit behind port interfaces                                                       | `src/server/types/ports.ts`                                          |
| Conventional Layering  | Explicit `config/`, `types/`, `lib/`, `middleware/`, `services/`, `features/`, `hooks/`, `components/` | `src/server/`, `src/client/`                                         |
| Fail-Safe Boundaries   | Typed `AppError` + central error handler sanitize failures                                             | `src/server/lib/errors.ts`, `src/server/middleware/error-handler.ts` |
| Observability          | Structured JSON logger centralizes all output                                                          | `src/server/lib/logger.ts`                                           |

## Run Locally & Checks

```bash
npm install
npm run verify      # format:check, lint, typecheck, test:coverage, build
npm run audit:cq    # structural & code-craft audit
npm run test:e2e    # Playwright + axe WCAG 2.2 AA against production build
```

## Project Layout

- `src/shared/` — shared Zod contracts
- `src/server/` — Hono API, middleware, ports, services, and feature modules
- `src/client/` — React 19 UI shell, hooks, and components
- `tests/` — mirrored unit, HTTP, and UI test suites
- `e2e/` — Playwright + axe accessibility and security probes
