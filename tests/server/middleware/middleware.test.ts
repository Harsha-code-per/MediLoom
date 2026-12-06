import { Hono } from 'hono';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { HTTP_STATUS } from '../../../src/server/config/http.js';
import { fetchJsonWithTimeout } from '../../../src/server/lib/fetch-json.js';
import { createLogger } from '../../../src/server/lib/logger.js';
import { createErrorHandler } from '../../../src/server/middleware/error-handler.js';
import { rateLimiter } from '../../../src/server/middleware/rate-limit.js';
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

describe('rate limiter and timeout fetch', () => {
  it('enforces per-IP sliding window rate limits', async () => {
    const app = new Hono();
    app.onError(createErrorHandler(logger));
    app.use('*', rateLimiter(2, 60_000));
    app.get('/ping', (c) => c.text('pong'));

    const headers = { 'x-forwarded-for': 'client-proxy-a' };
    expect((await app.request('/ping', { headers })).status).toBe(HTTP_STATUS.OK);
    expect((await app.request('/ping', { headers })).status).toBe(HTTP_STATUS.OK);
    expect((await app.request('/ping', { headers })).status).toBe(HTTP_STATUS.TOO_MANY_REQUESTS);
    expect((await app.request('/ping')).status).toBe(HTTP_STATUS.OK);
  });

  it('wraps fetchJsonWithTimeout error status into AppError', async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }))
      .mockResolvedValueOnce(new Response('nope', { status: 503 }));
    vi.stubGlobal('fetch', mockFetch);

    const data = await fetchJsonWithTimeout<{ ok: boolean }>('https://example.test/api');
    expect(data.ok).toBe(true);
    await expect(fetchJsonWithTimeout('https://example.test/fail')).rejects.toThrow(
      'Upstream service request failed.',
    );

    vi.unstubAllGlobals();
  });
});
