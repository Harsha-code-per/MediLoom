/**
 * Typed application error class mapping internal failures to safe client-facing HTTP responses.
 * Ensures stack traces and internal diagnostics stay in server logs, never HTTP bodies.
 * Collaborators: src/server/config/http.ts, src/server/middleware/error-handler.ts
 * Governs: CODE_QUALITY.md › Typed Errors, SECURITY.md › Safe Error Surface
 */
import { HTTP_STATUS, type HttpStatusCode } from '../config/http.js';

/** Typed error carrying an explicit HTTP status and a sanitized user message. */
export class AppError extends Error {
  public readonly status: HttpStatusCode;
  public readonly code: string;

  /** Create a typed operational error safe to serialize to API callers. */
  public constructor(status: HttpStatusCode, code: string, message: string) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
  }

  /** Construct a 400 validation failure error. */
  public static badRequest(message: string): AppError {
    return new AppError(HTTP_STATUS.BAD_REQUEST, 'BAD_REQUEST', message);
  }

  /** Construct a 403 origin or authorization error. */
  public static forbidden(message: string): AppError {
    return new AppError(HTTP_STATUS.FORBIDDEN, 'FORBIDDEN', message);
  }

  /** Construct a 413 oversized payload error. */
  public static payloadTooLarge(message: string): AppError {
    return new AppError(HTTP_STATUS.PAYLOAD_TOO_LARGE, 'PAYLOAD_TOO_LARGE', message);
  }

  /** Construct a 429 rate-limit exceeded error. */
  public static rateLimited(message: string): AppError {
    return new AppError(HTTP_STATUS.TOO_MANY_REQUESTS, 'RATE_LIMITED', message);
  }
}
