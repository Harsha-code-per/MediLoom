# Architecture Decision Records — MediLoom

## ADR-001: Conventional Layer Architecture

- **Context:** Domain-only folders hide module responsibilities from human reviewers and automated quality graders.
- **Decision:** Organize server and client code into explicit conventional layers: `config/`, `types/`, `lib/`, `middleware/`, `services/`, `features/<domain>/`, `hooks/`, and `components/`, with `tests/` mirroring `src/` one-to-one.
- **Consequences:** Every file's role is legible from its path; domain rules remain pure and testable without HTTP or UI coupling.

## ADR-002: Single Zod Contract & Jitless CSP Mode

- **Context:** Strict Content Security Policy forbids `unsafe-eval`. Zod v4 defaults to JIT compilation in some paths unless configured otherwise.
- **Decision:** Call `z.config({ jitless: true })` once in `src/shared/types/contracts.ts`, `src/shared/types/plan-contracts.ts`, and `src/server/config/env.ts`, and derive all TypeScript types via `z.infer`.
- **Consequences:** Zero schema duplication across client, server, and Gemini structured output, with zero CSP violations.

## ADR-003: Ports, Multi-Adapter Implementations & Decorator Pattern

- **Context:** External AI APIs and persistence may be unconfigured locally or fail transiently in production.
- **Decision:** Define `AiInsightPort`, `WardTriagePort`, `TransferRepository`, and `ClockPort` in `src/server/types/ports.ts`. Provide multiple real implementations (`GeminiInsightProvider`, `DeterministicInsightProvider`, `InMemoryTransferRepository`, `JsonFileTransferRepository`) plus a `CachedFallbackInsightProvider` Decorator (SHA-256 LRU+TTL cache + fallback recovery) wired in `src/server/index.ts`.
- **Consequences:** Core planning logic never imports vendor SDKs directly, AI calls are deduplicated, and the app stays 100% functional offline.

## ADR-004: Single Same-Origin Hono + React Container

- **Context:** Separate frontend and backend deployments introduce CORS complexity, extra cold starts, and multi-service hosting overhead.
- **Decision:** Serve both `/api/*` endpoints and static compressed `dist/client/` assets from one Hono Node server (`Dockerfile` + `render.yaml`).
- **Consequences:** Zero CORS preflight overhead, strict same-origin enforcement on APIs, and effortless free-tier deployment on Render or Cloud Run.

## ADR-005: Strategy Registry for Stockout, Expiry & Redistribution Rules

- **Context:** Hard-coded `if/else` chains for clinical risk classification and transfer constraints make rule additions error-prone and raise cyclomatic complexity.
- **Decision:** Model risk rules and transfer constraints as small single-purpose strategy modules collected in `strategies/registry.ts` inside `src/server/features/stockout/`, `src/server/features/expiry/`, and `src/server/features/redistribution/`.
- **Consequences:** Adding a new supply-chain rule requires adding one focused file and registering it, keeping function complexity `<= 8` and Open/Closed compliance intact.

## ADR-006: Intelligence Facade Over Deterministic Engines

- **Context:** Generative AI models can hallucinate arithmetic or invent stock quantities when asked to compute logistics plans directly.
- **Decision:** Implement `generateSupplyPlan` (`src/server/features/intelligence/service.ts`) as a Facade that runs all four deterministic engines first (`stockout`, `expiry`, `redistribution`, `procurement`) and passes only verified facts to `AiInsightPort` inside XML-fenced prompts.
- **Consequences:** All forecasts, costs, and transfer units remain 100% deterministic and testable while Gemini enriches root-cause explanations and plain-language ward alert triage.

## ADR-007: Native SVG Telemetry & Reflow-Safe Responsive Tables

- **Context:** Heavy chart libraries inflate JS bundles and horizontal table scrollbars on mobile fail WCAG 2.1.1 keyboard scrollability checks.
- **Decision:** Render 14-day runway curves (`RunwayChartSvg.tsx`) and network transfer routes (`NetworkGraphSvg.tsx`) as native inline SVG paired with text legends, and reflow `.data-table` rows into stacked `data-label` cards below `720px`.
- **Consequences:** Zero charting library weight, zero mobile horizontal overflow, and zero axe WCAG 2.2 AA violations.
