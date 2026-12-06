# Testing — MediLoom

## Verification Strategy

- **Unit & Integration Tests (Vitest + v8 coverage):** `tests/` mirrors `src/` 1-to-1 with enforced thresholds (`lines >= 95%`, `functions >= 95%`, `branches >= 90%`, `statements >= 95%` in `vitest.config.ts`).
- **End-to-End, Accessibility & Security Probes (Playwright + `@axe-core/playwright`):** `e2e/app.spec.ts` runs against the production build (`npm run build`) on Desktop Chrome and Pixel 7 mobile viewports, verifying live `/api/intelligence/plan`, ward triage, transfer approvals, Hindi locale switching, zero console/CSP errors, zero horizontal overflow, zero WCAG 2.2 AA violations, and `400`/`403`/`413` security rejections.

## Test Suites

| Suite                                                  | Proves                                                                                                                                                        |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/server/app.test.ts`                             | `/api/health`, strict CSP & security headers, 403 cross-origin/malformed origin, 404 fallback, env parsing, static asset caching                              |
| `tests/server/lib/core.test.ts`                        | Typed `AppError` factories, LRU+TTL cache eviction/expiry, structured JSON logger filtering                                                                   |
| `tests/server/middleware/middleware.test.ts`           | 413 oversized payload guard, 400 malformed JSON & schema validation, bounded 429 rate limiting & headers, `Sec-Fetch-Site` CSRF guard, 500 error sanitization |
| `tests/server/services/memory-repo.test.ts`            | `InMemoryTransferRepository` persistence and listing                                                                                                          |
| `tests/server/services/json-file-repo.test.ts`         | `JsonFileTransferRepository` atomic write+rename persistence, schema validation, and corrupt-file recovery                                                    |
| `tests/server/services/ai.test.ts`                     | Prompt angle-bracket fencing, Gemini model cascade, malformed/schema-invalid retries, SHA-256 cache hits, English & Hindi fallbacks, `WardTriageService`      |
| `tests/server/features/stockout/service.test.ts`       | Predictive runway math, Strategy Registry rules, context surge shifts, `POST /api/stockout/analyze`                                                           |
| `tests/server/features/expiry/service.test.ts`         | FEFO wastage calculation, INR exposure, Strategy Registry rules, `POST /api/expiry/analyze`                                                                   |
| `tests/server/features/redistribution/service.test.ts` | Benchmark A/B/C matching, 10-day donor buffer, cold-chain monsoon rejection, `POST /api/redistribution/propose` & `/decisions`                                |
| `tests/server/features/procurement/service.test.ts`    | Reorder point calculation, inbound transfer credit, `POST /api/procurement/plan`                                                                              |
| `tests/server/features/intelligence/service.test.ts`   | Facade orchestration, `POST /api/intelligence/plan` and `POST /api/intelligence/triage`                                                                       |
| `tests/client/App.test.tsx`                            | Landing page (`/`), Hindi toggle (`lang="hi"`), `/app/overview` navigation, deep-link `/app/procurement`, popstate fallback, offline status                   |
| `tests/client/workbench.test.tsx`                      | Sidebar collapse/expand, ward triage validation & alert intake, role/scenario/preset switching, module quick-links, Hindi & error recovery                    |
| `tests/client/pages.test.tsx`                          | Dedicated module routes (`/app/stockout`, `/app/expiry`, `/app/redistribution`, `/app/procurement`), stock edits, transfer workflow, manifest export          |
| `e2e/app.spec.ts`                                      | Live Landing (`/`) to all 5 `/app/*` pages walkthrough (Desktop Chrome + Pixel 7) with axe WCAG 2.2 AA, overflow check, CSP check, and security probes        |

## Commands

```bash
npm run verify      # format:check, lint, typecheck, test:coverage, build
npm run test:e2e    # Playwright + axe-core against production server
npm run audit:cq    # structural & code-craft audit
```
