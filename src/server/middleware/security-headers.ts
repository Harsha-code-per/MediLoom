/**
 * Hono middleware attaching strict CSP and browser hardening headers to every response.
 * Enforces zero inline script/style execution and clickjacking protection.
 * Collaborators: src/server/config/security-policy.ts, src/server/app.ts
 * Governs: SECURITY.md › Browser Hardening
 */
import type { MiddlewareHandler } from 'hono';
import { SECURITY_HEADERS } from '../config/security-policy.js';

/** Attach defensive HTTP security headers on every response. */
export function securityHeaders(): MiddlewareHandler {
  return async (c, next) => {
    await next();
    for (const [header, value] of Object.entries(SECURITY_HEADERS)) {
      c.header(header, value);
    }
  };
}
