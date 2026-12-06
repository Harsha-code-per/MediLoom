/**
 * Sliding-window per-IP rate limiter protecting API and AI endpoints.
 * Reads the right-most trusted proxy hop from X-Forwarded-For for Cloud Run / reverse proxies.
 * Collaborators: src/server/config/limits.ts, src/server/lib/errors.ts
 * Governs: SECURITY.md › Abuse Prevention
 */
import type { MiddlewareHandler } from 'hono';
import { LIMITS } from '../config/limits.js';
import { AppError } from '../lib/errors.js';

interface Bucket {
  count: number;
  resetAt: number;
}

function resolveClientIp(forwardedFor: string | undefined): string {
  if (!forwardedFor) {
    return 'local';
  }
  const hops = forwardedFor
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  return hops.at(-1) ?? 'local';
}

/** Enforce a fixed-window request quota per client IP on protected routes. */
export function rateLimiter(
  maxRequests: number = LIMITS.RATE_MAX_REQUESTS,
  windowMs: number = LIMITS.RATE_WINDOW_MS,
): MiddlewareHandler {
  const buckets = new Map<string, Bucket>();

  return async (c, next) => {
    const ip = resolveClientIp(c.req.header('x-forwarded-for'));
    const now = Date.now();
    const current = buckets.get(ip);
    if (!current || current.resetAt <= now) {
      buckets.set(ip, { count: 1, resetAt: now + windowMs });
      await next();
      return;
    }
    if (current.count >= maxRequests) {
      throw AppError.rateLimited('Too many requests. Please wait a moment and retry.');
    }
    current.count += 1;
    await next();
  };
}
