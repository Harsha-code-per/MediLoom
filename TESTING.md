# Testing — MediLoom

## Verification Strategy

- **Unit & Integration Tests (Vitest + v8 coverage):** `tests/` mirrors `src/` 1-to-1 with enforced coverage thresholds (`lines >= 95%`, `functions >= 95%`, `branches >= 90%`, `statements >= 95%` in `vitest.config.ts`).
- **End-to-End & Accessibility Tests (Playwright + `@axe-core/playwright`):** `e2e/app.spec.ts` executes against the production build (`npm run build`) on both Desktop Chrome and Pixel 7 mobile viewports, verifying zero console/CSP errors, zero horizontal overflow, WCAG 2.2 AA compliance, Hindi locale switching, and cross-site `403` refusal.

## Test Suites

| Suite                                        | Proves                                                                                                                                          |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/server/app.test.ts`                   | Health endpoint, strict CSP/security headers, 403 cross-origin & malformed origin rejection, 404 fallback, env parsing                          |
| `tests/server/lib/core.test.ts`              | Typed `AppError` factories, LRU+TTL eviction/expiration, structured logger filtering                                                            |
| `tests/server/middleware/middleware.test.ts` | Body size 413 guard, malformed JSON & Zod 400 handling, IP rate limiting 429, `AbortSignal.timeout` fetch wrapper, `InMemoryTransferRepository` |
| `tests/client/App.test.tsx`                  | Live `/api/health` readiness rendering, offline deterministic fallback UI, Hindi locale toggle (`lang="hi"`)                                    |
| `e2e/app.spec.ts`                            | Production bundle WCAG 2.2 AA audit (desktop + Pixel 7), zero CSP/console errors, zero overflow, cross-origin 403 probe                         |
