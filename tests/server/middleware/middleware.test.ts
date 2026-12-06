import { Hono } from 'hono';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { HTTP_STATUS } from '../../../src/server/config/http.js';
import { createLogger } from '../../../src/server/lib/logger.js';
import { createErrorHandler } from '../../../src/server/middleware/error-handler.js';
import { rateLimiter } from '../../../src/server/middleware/rate-limit.js';
import { sameOriginGuard } from '../../../src/server/middleware/same-origin.js';
import { getValidatedBody, validateBody } from '../../../src/server/middleware/validate.js';

const logger = createLogger('error');
const schema = z.object({ name: z.string().min(1) });

describe('validation and error-handler middleware', () => {
  it('validates JSON payloads and rejects malformed or oversized bodies', async () => {
    const app = new Hono();
    app.onError(createErrorHandler(logger));
    app.post('/echo', validateBody(schema, logger), (c) => {
      const body = getValidatedBody(c, schema);
      return c.json(body);
    });

    const okRes = await app.request('/echo', {
      method: 'POST',
      body: JSON.stringify({ name: 'Paracetamol' }),
    });
    expect(okRes.status).toBe(HTTP_STATUS.OK);

    const badJson = await app.request('/echo', { method: 'POST', body: '{bad' });
    expect(badJson.status).toBe(HTTP_STATUS.BAD_REQUEST);

    const invalidSchema = await app.request('/echo', {
      method: 'POST',
      body: JSON.stringify({ name: '' }),
    });
    expect(invalidSchema.status).toBe(HTTP_STATUS.BAD_REQUEST);

    const oversized = await app.request('/echo', {
      method: 'POST',
      headers: { 'content-length': '9999999' },
      body: JSON.stringify({ name: 'x' }),
    });
    expect(oversized.status).toBe(HTTP_STATUS.PAYLOAD_TOO_LARGE);

    const oversizedStream = await app.request('/echo', {
      method: 'POST',
      body: JSON.stringify({ name: 'a'.repeat(70_000) }),
    });
    expect(oversizedStream.status).toBe(HTTP_STATUS.PAYLOAD_TOO_LARGE);
  });

  it('maps unexpected runtime errors to sanitized 500 JSON responses', async () => {
    const app = new Hono();
    app.onError(createErrorHandler(logger));
    app.get('/boom', () => {
      throw new Error('sensitive internal detail');
    });

    const res = await app.request('/boom');
    expect(res.status).toBe(HTTP_STATUS.INTERNAL_ERROR);
    const body = (await res.json()) as { error: { code: string; message: string } };
    expect(body.error.code).toBe('INTERNAL_ERROR');
    expect(body.error.message).not.toContain('sensitive');
  });
});

describe('rate limiter and same-origin security middleware', () => {
  it('enforces bounded per-IP quotas, Retry-After headers, and window resets', async () => {
    vi.useFakeTimers();
    const app = new Hono();
    app.onError(createErrorHandler(logger));
    app.use('*', rateLimiter(2, 10_000, 2));
    app.get('/ping', (c) => c.text('pong'));

    const headersA = { 'x-forwarded-for': 'client-proxy-a' };
    expect((await app.request('/ping', { headers: headersA })).status).toBe(HTTP_STATUS.OK);
    expect((await app.request('/ping', { headers: headersA })).status).toBe(HTTP_STATUS.OK);

    const throttled = await app.request('/ping', { headers: headersA });
    expect(throttled.status).toBe(HTTP_STATUS.TOO_MANY_REQUESTS);
    expect(Number(throttled.headers.get('retry-after'))).toBeGreaterThanOrEqual(1);

    // Fill cardinality cap so oldest IP bucket is evicted cleanly
    expect((await app.request('/ping', { headers: { 'x-forwarded-for': 'ip-b' } })).status).toBe(
      HTTP_STATUS.OK,
    );
    expect((await app.request('/ping', { headers: { 'x-forwarded-for': 'ip-c' } })).status).toBe(
      HTTP_STATUS.OK,
    );

    vi.advanceTimersByTime(11_000);
    expect((await app.request('/ping', { headers: headersA })).status).toBe(HTTP_STATUS.OK);
    vi.useRealTimers();
  });

  it('blocks Sec-Fetch-Site: cross-site and permits allowlisted origins', async () => {
    const app = new Hono();
    app.onError(createErrorHandler(logger));
    app.use('*', sameOriginGuard('https://trusted.mediloom.org'));
    app.post('/mutate', (c) => c.json({ ok: true }));

    const blockedSite = await app.request('/mutate', {
      method: 'POST',
      headers: { host: 'mediloom.local', 'sec-fetch-site': 'cross-site' },
    });
    expect(blockedSite.status).toBe(HTTP_STATUS.FORBIDDEN);

    const allowedOrigin = await app.request('/mutate', {
      method: 'POST',
      headers: { host: 'mediloom.local', origin: 'https://trusted.mediloom.org' },
    });
    expect(allowedOrigin.status).toBe(HTTP_STATUS.OK);
  });
});
