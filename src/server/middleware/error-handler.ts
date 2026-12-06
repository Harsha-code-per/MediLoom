/**
 * Central Hono error handler translating thrown errors into sanitized JSON responses.
 * Logs internal details with context while never leaking stack traces to callers.
 * Collaborators: src/server/lib/errors.ts, src/server/lib/logger.ts
 * Governs: CODE_QUALITY.md › Error Handling, SECURITY.md › Safe Error Surface
 */
import type { ErrorHandler } from 'hono';
import { HTTP_STATUS } from '../config/http.js';
import { AppError } from '../lib/errors.js';
import type { Logger } from '../lib/logger.js';

/** Build the central error handler bound to the application logger. */
export function createErrorHandler(logger: Logger): ErrorHandler {
  return (err, c) => {
    if (err instanceof AppError) {
      logger.warn('operational_error', { code: err.code, status: err.status, path: c.req.path });
      return c.json({ error: { code: err.code, message: err.message } }, err.status);
    }
    logger.error('unexpected_error', {
      path: c.req.path,
      error: err instanceof Error ? err.message : 'Unknown error',
    });
    return c.json(
      { error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' } },
      HTTP_STATUS.INTERNAL_ERROR,
    );
  };
}
