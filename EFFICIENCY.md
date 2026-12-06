# Efficiency — MediLoom

## Design Choices

- **Deterministic Core First (`src/server/features/intelligence/service.ts`):** All stockout, expiry, redistribution, and procurement arithmetic runs locally in milliseconds before invoking AI.
- **AI Deduplication & Cascade (`src/server/services/ai/cached-provider.ts`, `gemini-provider.ts`):** Uses SHA-256 keyed LRU+TTL cache (`LIMITS.CACHE_MAX_ENTRIES = 128`, `LIMITS.CACHE_TTL_MS = 300_000`) for live Gemini outputs, fast `gemini-2.5-flash-lite` before `gemini-2.5-flash`, `temperature: 0.2`, and `15_000ms` bounded timeout. Fallback answers are never cached when AI is configured.
- **Single Same-Origin Server (`src/server/app.ts`):** One Hono server delivers compressed (`/api/*` + static SPA) responses with `Cache-Control: public, max-age=31536000, immutable` on hashed `/assets/*` bundles.
- **Route Code-Splitting & GPU-Composited UI (`src/client/App.tsx`, `use-hero-motion.ts`, `RunwayChartSvg.tsx`):** Lazy-loads `SupplyWorkbench` into a separate 9.48 kB gzipped chunk; drives the 3D hero diorama strictly with GPU-composited CSS/GSAP `transform` (honoring `prefers-reduced-motion: reduce`), native inline SVG charts, and self-hosted subset fonts.
- **Scale-to-Zero Container (`Dockerfile`, `render.yaml`):** Multi-stage Alpine image running as non-root `mediloom`, with `/api/health` responding without upstream AI or storage wakeups.
