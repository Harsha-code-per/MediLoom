# Efficiency — MediLoom

## Design Choices

- **Single Same-Origin Runtime (`src/server/app.ts`):** One Hono Node process serves `/api/*` and built `dist/client/` assets with gzip/brotli compression and immutable `Cache-Control` headers (`max-age=31536000, immutable`) on `/assets/*`.
- **Zero Heavy UI Libraries:** No heavyweight chart or animation libraries; visualizations use native inline SVG and CSS transitions.
- **Bounded Execution (`src/server/config/limits.ts`, `src/server/lib/cache.ts`):** Deterministic domain calculations run locally first; outbound requests enforce `AbortSignal.timeout`; AI narratives use SHA-256 LRU+TTL caching and model fallback chains.
- **Scale-to-Zero Ready (`Dockerfile`, `render.yaml`):** Multi-stage Alpine container runs as non-root user `mediloom`, exposes `/api/health` without triggering upstream AI or database wakeups.
