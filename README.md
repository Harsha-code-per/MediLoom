# MediLoom — Last-Mile Medicine Supply Intelligence

**Prevent essential medicine stockouts before they happen.** MediLoom predicts facility-level stockouts, flags near-expiry inventory for FEFO rescue, matches surplus clinics to deficit pharmacies under real transport constraints, and explains every decision in English or Hindi.

- **Stack:** TypeScript 5.9 · Hono · React 19 · Vite · Zod v4 (`jitless`) · `@google/genai` · Vitest · Playwright + `@axe-core/playwright`
- **License:** MIT

## Contents

1. [Chosen Vertical](#chosen-vertical)
2. [Approach and Logic](#approach-and-logic)
3. [How the Solution Works](#how-the-solution-works)
4. [Google Services Used](#google-services-used)
5. [Assumptions](#assumptions)
6. [Evaluation Map](#evaluation-map)
7. [Engineering Principles](#engineering-principles)
8. [Run Locally, Configuration & Checks](#run-locally-configuration--checks)
9. [Deploy Commands](#deploy-commands)
10. [Project Layout & Sources](#project-layout--sources)

## Chosen Vertical

**Hospital & District Pharmacy Supply Operations** — tailored for **Hospital Pharmacy Leads**, **Rural PHC Medical Officers**, and **Regional Cold-Chain Coordinators** managing essential medicines across multi-tier healthcare facilities.

| Brief Phrase                       | MediLoom Capability                                                                   | Code Location                                                  | Proven By                                              |
| ---------------------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------ |
| Predictive Stockout Intelligence   | Adjusted burn rate, days of cover, 14-day SVG curve, Strategy Registry rules          | `src/server/features/stockout/`                                | `tests/server/features/stockout/service.test.ts`       |
| Medicine Expiry Intelligence       | FEFO wastage calculation (units & INR) and mitigation actions                         | `src/server/features/expiry/`                                  | `tests/server/features/expiry/service.test.ts`         |
| Smart Resource Redistribution      | Constraint-checked donor-to-recipient matching, approval persistence, manifest export | `src/server/features/redistribution/`                          | `tests/server/features/redistribution/service.test.ts` |
| Intelligent Procurement Planning   | Reorder point, lead-time buffer, inbound-transfer deduction                           | `src/server/features/procurement/`                             | `tests/server/features/procurement/service.test.ts`    |
| AI Decision Intelligence & Context | Role/scenario context multipliers, Gemini 2.5 grounded brief, ward alert triage       | `src/server/features/intelligence/`, `src/server/services/ai/` | `tests/server/services/ai.test.ts`, `e2e/app.spec.ts`  |

## Approach and Logic

```mermaid
flowchart LR
  U[Inventory Matrix + Role & Scenario Context] --> V[Zod Boundary Validation]
  V --> S[Stockout Forecast Engine + Strategy Registry]
  V --> E[FEFO Expiry Engine + Strategy Registry]
  S --> R[Constrained Redistribution Matcher]
  E --> R
  R --> P[Net Procurement Planner]
  P --> AI[Gemini 2.5 Grounded Narrative + SHA-256 Cache]
  AI -->|Offline or Timeout| FB[Deterministic English/Hindi Fallback]
  AI --> UI[Clinical Cartography Workbench]
  FB --> UI
```

1. **Deterministic Core First:** All days-of-cover, expiry exposure, transfer feasibility, and reorder math run purely inside `src/server/features/*` using context multipliers (`src/server/config/domain-rules.ts`).
2. **Strategy Registries:** Risk rules and transfer constraints live as independent modules registered in `strategies/registry.ts`.
3. **Grounded AI Layer:** `@google/genai` receives only verified engine metrics plus XML-fenced ward notes (`<untrusted_ward_note>`), returning schema-validated JSON with an automatic deterministic fallback.

## How the Solution Works

| Step                      | File                                           | What Happens                                                                                                    |
| ------------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 1. Security & Validation  | `src/server/middleware/`                       | Enforces strict CSP, `403` same-origin check, `429` IP rate limit, `413` body cap, and `400` Zod parsing        |
| 2. Intelligence Facade    | `src/server/features/intelligence/service.ts`  | Executes stockout, expiry, redistribution, and procurement engines in order                                     |
| 3. AI Cascade & Cache     | `src/server/services/ai/cached-provider.ts`    | Checks SHA-256 LRU+TTL cache; tries `gemini-2.5-flash-lite` -> `gemini-2.5-flash`; falls back deterministically |
| 4. Transfer Authorization | `src/server/features/redistribution/routes.ts` | Records staff `approved` / `dispatched` decisions behind `TransferRepository`                                   |

Example request (`POST /api/intelligence/plan` with Brief Benchmark A/B/C):

```json
{
  "summaryMetrics": {
    "criticalStockouts": 1,
    "atRiskExpiryUnits": 144,
    "totalTransfersProposed": 3,
    "totalUnitsRedistributed": 42
  },
  "narrative": {
    "summary": "Supply intelligence evaluated for Hospital Pharmacy Lead under Normal Operations. 1 critical stockouts...",
    "source": "deterministic_fallback"
  }
}
```

## Google Services Used

| Service                         | Purpose                                                                                                                          | Integration Location                                              |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Google Gemini (`@google/genai`) | Grounded decision brief (`POST /api/intelligence/plan`) and natural-language ward alert triage (`POST /api/intelligence/triage`) | `src/server/services/ai/gemini-provider.ts`, `triage-provider.ts` |
| Cloud Run / Container Runtime   | Multi-stage non-root Node container ready for Cloud Run (`PORT=8080`) or Render                                                  | `Dockerfile`, `render.yaml`                                       |

## Assumptions

- Inventory inputs represent synchronized batch snapshots across a connected healthcare cluster.
- Donor facilities always retain at least `10` days (`LIMITS.MIN_DONOR_BUFFER_DAYS`) or role-adjusted safety cover post-transfer.
- Cold-chain transfers (`coldChainRequired: true`) are disallowed when estimated transit exceeds `2` days (`DOMAIN_CONSTANTS.MAX_COLD_CHAIN_TRANSIT_DAYS`).

## Evaluation Map

| Criterion         | Document                                     | Key Implementation Files                                                                            |
| ----------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Code Quality      | [CODE_QUALITY.md](CODE_QUALITY.md)           | `eslint.config.js`, `src/server/config/`, `src/server/lib/`, `docs/DECISIONS.md`                    |
| Security          | [SECURITY.md](SECURITY.md)                   | `src/server/config/security-policy.ts`, `src/server/middleware/`, `src/server/config/ai-prompts.ts` |
| Efficiency        | [EFFICIENCY.md](EFFICIENCY.md)               | `src/server/services/ai/cached-provider.ts`, `src/server/app.ts`, `Dockerfile`                      |
| Testing           | [TESTING.md](TESTING.md)                     | `vitest.config.ts`, `tests/`, `e2e/app.spec.ts`, `.github/workflows/ci.yml`                         |
| Accessibility     | [ACCESSIBILITY.md](ACCESSIBILITY.md)         | `src/client/components/`, `src/client/hooks/use-locale.ts`, `src/client/styles/base.css`            |
| Problem Alignment | [PROBLEM_ALIGNMENT.md](PROBLEM_ALIGNMENT.md) | `src/server/features/*`, `src/client/config/preset-brief.ts`                                        |

## Engineering Principles

| Principle                       | Implementation                                                                | Location                                                                        |
| ------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Single Source of Truth          | Shared Zod v4 contracts (`jitless: true`) derive all types                    | `src/shared/types/contracts.ts`, `plan-contracts.ts`                            |
| Open/Closed (Strategy Registry) | Pluggable rules collected in registries without modifying engines             | `src/server/features/*/strategies/registry.ts`                                  |
| Dependency Inversion (Ports)    | AI and persistence abstracted behind interfaces with multiple implementations | `src/server/types/ports.ts`, `src/server/services/`                             |
| Decorator & Facade              | Caching/fallback decorator wraps AI; Facade coordinates four engines          | `src/server/services/ai/cached-provider.ts`, `features/intelligence/service.ts` |
| Typed Fail-Safe Boundaries      | `AppError` + central handler keep stack traces out of HTTP responses          | `src/server/lib/errors.ts`, `src/server/middleware/error-handler.ts`            |

## Run Locally, Configuration & Checks

```bash
npm install
npm run verify      # format:check, lint (0 warnings), typecheck, test:coverage (>=95% lines), build
npm run test:e2e    # Playwright + axe WCAG 2.2 AA (Desktop Chrome + Pixel 7)
npm run audit:cq    # structural & code-craft audit (0 findings)
npm start           # serves http://localhost:8080
```

Configuration variables (see `.env.example`): `PORT` (`8080`), `NODE_ENV`, `LOG_LEVEL`, `ALLOWED_ORIGINS`, `GEMINI_API_KEY` (optional; falls back cleanly when omitted), `TRANSFER_STORE_PATH` (optional file path for atomic JSON persistence).

## Deploy Commands

- **Render (Free Docker Web Service):** Connect repo using `render.yaml` and add `GEMINI_API_KEY` in the Render environment settings.
- **Google Cloud Run:**
  ```bash
  gcloud run deploy mediloom --source . --region asia-south1 --min-instances 0 --max-instances 1 --allow-unauthenticated
  ```

## Project Layout & Sources

- `src/shared/` — shared Zod contracts
- `src/server/` — Hono server (`config/`, `types/`, `lib/`, `middleware/`, `services/`, `features/`)
- `src/client/` — React 19 multi-page UI (`config/`, `types/`, `lib/`, `hooks/`, `pages/`, `components/`, `styles/`) supporting `/` landing and `/app/{overview,stockout,expiry,redistribution,procurement}` modules
- `tests/` & `e2e/` — mirrored Vitest suites and Playwright + axe-core E2E specs
- **Sources:** WHO Essential Medicines List supply-chain FEFO standards; Google `@google/genai` SDK documentation; WCAG 2.2 AA specification.
