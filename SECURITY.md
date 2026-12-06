# Security — MediLoom

## Controls Implemented

- **Strict Content Security Policy (`src/server/config/security-policy.ts`):** `default-src 'self'`, `script-src 'self'`, `style-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, zero inline code, zero `eval`. Zod v4 runs in `jitless: true` mode (`src/shared/types/contracts.ts`).
- **Same-Origin Enforcement (`src/server/middleware/same-origin.ts`):** Rejects mismatched or malformed `Origin` headers with `403`.
- **Bounded Input Validation (`src/server/middleware/validate.ts`):** Checks `Content-Length` and raw UTF-8 byte size against `LIMITS.BODY_MAX_BYTES` (`413`), parses JSON safely (`400`), and validates against Zod schemas (`400`).
- **Rate Limiting (`src/server/middleware/rate-limit.ts`):** Per-IP window using the right-most `X-Forwarded-For` proxy hop (`429`).
- **Safe Error Surface (`src/server/middleware/error-handler.ts`, `src/server/lib/errors.ts`):** Returns sanitized error codes/messages to callers while logging structured context internally.
- **Secret Handling (`src/server/config/env.ts`):** Secrets are injected via environment variables or Secret Manager at deploy time and never stored in source or container layers.
- **Automated Auditing:** `.github/workflows/ci.yml` runs `npm audit --omit=dev`; `.github/workflows/codeql.yml` runs CodeQL on every push.
