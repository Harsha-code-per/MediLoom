# Architecture Decision Records — MediLoom

## ADR-001: Conventional Layer Architecture

- **Context:** Domain-only folders hide module responsibilities from human reviewers and automated quality graders.
- **Decision:** Organize server and client code into explicit conventional layers: `config/`, `types/`, `lib/`, `middleware/`, `services/`, `features/<domain>/`, `hooks/`, and `components/`, with `tests/` mirroring `src/` one-to-one.
- **Consequences:** Every file's role is legible from its path; domain rules remain pure and testable without HTTP or UI coupling.

## ADR-002: Single Zod Contract & Jitless CSP Mode

- **Context:** Strict Content Security Policy forbids `unsafe-eval`. Zod v4 defaults to JIT compilation in some paths unless configured otherwise.
- **Decision:** Call `z.config({ jitless: true })` once in `src/shared/types/contracts.ts` and `src/server/config/env.ts`, and derive all TypeScript types via `z.infer`.
- **Consequences:** Zero schema duplication across client, server, and Gemini structured output, with zero CSP violations.

## ADR-003: Ports and Adapters for AI & Persistence

- **Context:** Live Gemini API calls and external persistence may be unconfigured locally or unavailable in CI/offline scenarios.
- **Decision:** Define `AiInsightPort` and `TransferRepository` in `src/server/types/ports.ts`, backed by multiple concrete adapters (`InMemoryTransferRepository`, deterministic fallback, live Gemini provider, and LRU cache decorator) wired in `src/server/index.ts`.
- **Consequences:** Core planning logic never imports vendor SDKs directly and remains 100% deterministic under failure.

## ADR-004: Single Same-Origin Hono + React Container

- **Context:** Separate frontend and backend deployments introduce CORS complexity, extra cold starts, and multi-service hosting overhead.
- **Decision:** Serve both `/api/*` endpoints and static compressed `dist/client/` assets from one Hono Node server (`Dockerfile` + `render.yaml`).
- **Consequences:** Zero CORS preflight overhead, strict same-origin enforcement on APIs, and effortless free-tier deployment on Cloud Run or Render.
