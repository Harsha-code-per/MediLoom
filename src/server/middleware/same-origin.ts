/**
 * Same-origin and Fetch Metadata enforcement middleware protecting API routes from CSRF.
 * Rejects cross-site or malformed Origin headers and Sec-Fetch-Site: cross-site requests with 403.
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

function isOriginAllowed(
  origin: string | undefined,
  requestHost: string,
  extraHosts: ReadonlySet<string>,
): boolean {
  if (origin === undefined) {
    return true;
  }
  const originHost = parseOriginHost(origin);
  return originHost !== null && (originHost === requestHost || extraHosts.has(originHost));
}

/** Reject requests from untrusted origins or cross-site fetch contexts with 403 Forbidden. */
export function sameOriginGuard(allowedOriginsCsv = ''): MiddlewareHandler {
  const extraHosts = new Set(
    allowedOriginsCsv
      .split(',')
      .map((entry) => parseOriginHost(entry.trim()))
      .filter((host): host is string => host !== null),
  );

  return async (c, next) => {
    const origin = c.req.header('origin');
    const requestHost = (c.req.header('host') ?? '').toLowerCase();
    const fetchSite = c.req.header('sec-fetch-site')?.toLowerCase();

    if (!isOriginAllowed(origin, requestHost, extraHosts)) {
      throw AppError.forbidden('Cross-origin requests are not permitted.');
    }
    if (fetchSite === 'cross-site' && origin === undefined) {
      throw AppError.forbidden('Cross-site requests are not permitted.');
    }
    await next();
  };
}
