# Efficiency — MediLoom

## Design Choices

- **Deterministic Core First (`src/server/features/intelligence/service.ts`):** All stockout, expiry, redistribution, and procurement arithmetic runs locally in milliseconds before invoking AI.
- **AI Deduplication & Cascade (`src/server/services/ai/cached-provider.ts`, `gemini-provider.ts`):** Uses SHA-256 keyed LRU+TTL cache (`LIMITS.CACHE_MAX_ENTRIES = 128`, `LIMITS.CACHE_TTL_MS = 300_000`) for live Gemini outputs, fast `gemini-2.5-flash-lite` before `gemini-2.5-flash`, `temperature: 0.2`, and `15_000ms` bounded timeout. Fallback answers are never cached when AI is configured.
- **Single Same-Origin Server (`src/server/app.ts`):** One Hono server delivers compressed (`/api/*` + static SPA) responses with `Cache-Control: public, max-age=31536000, immutable` on hashed `/assets/*` bundles.
- **Route Code-Splitting & Zero Heavy UI Deps (`src/client/App.tsx`, `RunwayChartSvg.tsx`, `NetworkGraphSvg.tsx`):** Lazy-loads `SupplyWorkbench` into a separate 6.60 kB gzipped chunk; renders charts as native inline SVG with CSS animations and self-hosted `unicode-range` subset fonts (`font-display: swap`).
- **Scale-to-Zero Container (`Dockerfile`, `render.yaml`):** Multi-stage Alpine image running as non-root `mediloom`, with `/api/health` responding without upstream AI or storage wakeups.
