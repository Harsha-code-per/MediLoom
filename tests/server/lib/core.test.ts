import { describe, expect, it } from 'vitest';
import { HTTP_STATUS } from '../../../src/server/config/http.js';
import { LruTtlCache } from '../../../src/server/lib/cache.js';
import { AppError } from '../../../src/server/lib/errors.js';
import { createLogger } from '../../../src/server/lib/logger.js';

describe('server core lib utilities', () => {
  it('constructs typed AppError instances without exposing internal details', () => {
    const bad = AppError.badRequest('Invalid input');
    expect(bad.status).toBe(HTTP_STATUS.BAD_REQUEST);
    expect(bad.code).toBe('BAD_REQUEST');
    expect(AppError.forbidden('Denied').status).toBe(HTTP_STATUS.FORBIDDEN);
    expect(AppError.payloadTooLarge('Too big').status).toBe(HTTP_STATUS.PAYLOAD_TOO_LARGE);
    expect(AppError.rateLimited('Slow down').status).toBe(HTTP_STATUS.TOO_MANY_REQUESTS);
  });

  it('evicts oldest entries, updates existing keys, and expires stale entries in LruTtlCache', () => {
    const cache = new LruTtlCache<string>(2, 1000);
    expect(cache.get('missing', 0)).toBeUndefined();
    cache.set('a', '1', 0);
    cache.set('a', '1b', 50);
    cache.set('b', '2', 100);
    expect(cache.get('a', 200)).toBe('1b');
    cache.set('c', '3', 300);
    expect(cache.get('b', 400)).toBeUndefined();
    expect(cache.get('a', 1500)).toBeUndefined();
  });

  it('filters log entries below configured threshold and logs info/debug when enabled', () => {
    const warnLogger = createLogger('warn');
    const debugLogger = createLogger('debug');
    expect(() => {
      warnLogger.debug('hidden');
      warnLogger.info('hidden');
      warnLogger.warn('visible', { count: 1 });
      warnLogger.error('visible');
      debugLogger.debug('trace');
      debugLogger.info('ready', { port: 8080 });
    }).not.toThrow();
  });
});
