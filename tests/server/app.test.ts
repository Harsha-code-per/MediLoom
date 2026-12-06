import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/server/app.js';
import { parseEnv } from '../../src/server/config/env.js';
import { HTTP_STATUS } from '../../src/server/config/http.js';
import { createLogger } from '../../src/server/lib/logger.js';

function buildTestApp() {
  return createApp({
    logger: createLogger('error'),
    allowedOrigins: 'https://mediloom.example',
    health: {
      aiConfigured: false,
      persistence: 'memory',
      clock: { now: () => new Date('2026-12-06T04:00:00.000Z') },
    },
  });
}

describe('MediLoom Hono app scaffold', () => {
  it('returns health payload and strict security headers on GET /api/health', async () => {
    const app = buildTestApp();
    const res = await app.request('/api/health', {
      headers: { host: 'localhost:8080' },
    });

    expect(res.status).toBe(HTTP_STATUS.OK);
    expect(res.headers.get('content-security-policy')).toContain("default-src 'self'");
    expect(res.headers.get('x-frame-options')).toBe('DENY');

    const body = (await res.json()) as { status: string; aiConfigured: boolean };
    expect(body.status).toBe('ok');
    expect(body.aiConfigured).toBe(false);
  });

  it('rejects cross-site requests with 403 and malformed Origin with 403', async () => {
    const app = buildTestApp();
    const crossSite = await app.request('/api/health', {
      headers: { host: 'localhost:8080', origin: 'https://evil.example' },
    });
    expect(crossSite.status).toBe(HTTP_STATUS.FORBIDDEN);

    const malformed = await app.request('/api/health', {
      headers: { host: 'localhost:8080', origin: 'not a valid url' },
    });
    expect(malformed.status).toBe(HTTP_STATUS.FORBIDDEN);
  });

  it('allows explicitly allowlisted origins and returns 404 on unknown API paths', async () => {
    const app = buildTestApp();
    const allowed = await app.request('/api/health', {
      headers: { host: 'localhost:8080', origin: 'https://mediloom.example' },
    });
    expect(allowed.status).toBe(HTTP_STATUS.OK);

    const missing = await app.request('/api/does-not-exist', {
      headers: { host: 'localhost:8080' },
    });
    expect(missing.status).toBe(HTTP_STATUS.NOT_FOUND);
  });

  it('validates environment defaults and rejects invalid configuration cleanly', () => {
    const env = parseEnv({});
    expect(env.NODE_ENV).toBe('development');
    expect(env.PORT).toBe(8080);

    const fileEnv = parseEnv({ TRANSFER_STORE_PATH: './data/ledger.json', NODE_ENV: 'production' });
    expect(fileEnv.TRANSFER_STORE_PATH).toBe('./data/ledger.json');
    expect(() => parseEnv({ PORT: '99999' })).toThrow();
  });

  it('serves static asset cache headers when serveClient is enabled', async () => {
    const app = createApp({
      logger: createLogger('error'),
      allowedOrigins: '',
      serveClient: true,
      health: {
        aiConfigured: true,
        persistence: 'file',
        clock: { now: () => new Date('2026-12-06T04:00:00.000Z') },
      },
    });
    const res = await app.request('/assets/nonexistent.js', {
      headers: { host: 'localhost:8080' },
    });
    expect(res.headers.get('cache-control')).toContain('immutable');
  });
});
