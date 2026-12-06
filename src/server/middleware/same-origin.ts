/**
 * Same-origin enforcement middleware for state-changing API routes.
 * Rejects cross-site or malformed Origin headers with 403 before route handlers run.
 * Collaborators: src/server/lib/errors.ts, src/server/config/env.ts
 * Governs: SECURITY.md › CSRF and Same-Origin Protection
 */
import type { MiddlewareHandler } from 'hono';
import { AppError } from '../lib/errors.js';

function parseOriginHost(rawOrigin: string): string | null {
  if (!URL.canParse(rawOrigin)) {
    return null;
  }
  return new URL(rawOrigin).host.toLowerCase();
}

/** Reject state-changing requests whose Origin header does not match the request host or allowlist. */
export function sameOriginGuard(allowedOriginsCsv = ''): MiddlewareHandler {
  const extraHosts = new Set(
    allowedOriginsCsv
      .split(',')
      .map((entry) => parseOriginHost(entry.trim()))
      .filter((host): host is string => host !== null),
  );

  return async (c, next) => {
    const origin = c.req.header('origin');
    if (origin !== undefined) {
      const originHost = parseOriginHost(origin);
      const requestHost = (c.req.header('host') ?? '').toLowerCase();
      if (!originHost || (originHost !== requestHost && !extraHosts.has(originHost))) {
        throw AppError.forbidden('Cross-origin requests are not permitted.');
      }
    }
    await next();
  };
}
