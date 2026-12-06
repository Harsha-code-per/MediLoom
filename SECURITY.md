# Security — MediLoom

## Controls Implemented

- **Strict Content Security Policy (`src/server/config/security-policy.ts`):** `default-src 'self'`, `script-src 'self'`, `style-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, zero inline code, zero `eval`. Zod v4 runs globally with `z.config({ jitless: true })` (`src/shared/types/contracts.ts`, `src/shared/types/plan-contracts.ts`, `src/server/config/env.ts`).
- **Same-Origin Enforcement (`src/server/middleware/same-origin.ts`):** Uses `URL.canParse` to reject cross-site or malformed `Origin` headers with `403` before route handlers run.
- **Bounded Input Validation (`src/server/middleware/validate.ts`):** Enforces `LIMITS.BODY_MAX_BYTES` (`65_536` bytes -> `413`), rejects malformed JSON (`400`), and validates all payloads with Zod schemas (`400`).
- **Rate Limiting (`src/server/middleware/rate-limit.ts`):** Sliding-window per-IP limiter reading the right-most trusted `X-Forwarded-For` proxy hop (`429`).
- **Prompt Injection Defence (`src/server/config/ai-prompts.ts`, `src/server/services/ai/*`):** Escapes `<` and `>` inside untrusted ward notes, fences text inside `<untrusted_ward_note>` tags, marks content untrusted in system instructions, validates AI JSON against Zod schemas, and prevents AI from modifying deterministic numbers.
- **Safe Error Surface (`src/server/middleware/error-handler.ts`, `src/server/lib/errors.ts`):** Maps errors to sanitized JSON codes/messages; stack traces stay in structured server logs only.
- **Secret & Asset Hygiene:** Zero secrets in repo or container layers; fonts (`@fontsource-variable/noto-sans`, `@fontsource/ibm-plex-mono`) are 100% self-hosted with zero third-party CDNs; `npm audit --omit=dev` reports 0 vulnerabilities; CodeQL scans every push (`.github/workflows/codeql.yml`).
