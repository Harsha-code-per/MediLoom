/**
 * Bounded per-IP fixed-window rate limiter protecting API and AI endpoints from abuse.
 * Caps bucket cardinality against memory exhaustion and emits standard RateLimit/Retry-After headers.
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

function pruneAndCapBuckets(buckets: Map<string, Bucket>, maxBuckets: number, now: number): void {
  if (buckets.size < maxBuckets) {
    return;
  }
  for (const [key, entry] of buckets) {
    if (entry.resetAt <= now) {
      buckets.delete(key);
    }
  }
  while (buckets.size >= maxBuckets) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey === undefined) {
      break;
    }
    buckets.delete(oldestKey);
  }
}

/** Enforce a bounded fixed-window request quota per client IP on protected routes. */
export function rateLimiter(
  maxRequests: number = LIMITS.RATE_MAX_REQUESTS,
  windowMs: number = LIMITS.RATE_WINDOW_MS,
  maxBuckets: number = LIMITS.RATE_LIMIT_MAX_BUCKETS,
): MiddlewareHandler {
  const buckets = new Map<string, Bucket>();

  return async (c, next) => {
    const ip = resolveClientIp(c.req.header('x-forwarded-for'));
    const now = Date.now();
    const current = buckets.get(ip);

    if (!current || current.resetAt <= now) {
      pruneAndCapBuckets(buckets, maxBuckets, now);
      buckets.set(ip, { count: 1, resetAt: now + windowMs });
      c.header('RateLimit-Limit', String(maxRequests));
      c.header('RateLimit-Remaining', String(Math.max(0, maxRequests - 1)));
      await next();
      return;
    }

    if (current.count >= maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
      c.header('Retry-After', String(retryAfterSec));
      throw AppError.rateLimited('Too many requests. Please wait a moment and retry.');
    }

    current.count += 1;
    c.header('RateLimit-Limit', String(maxRequests));
    c.header('RateLimit-Remaining', String(Math.max(0, maxRequests - current.count)));
    await next();
  };
}
