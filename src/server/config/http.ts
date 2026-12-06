/**
 * Central HTTP status code map for MediLoom API boundaries.
 * Isolates protocol status literals in config/ so handlers and errors share one source of truth.
 * Collaborators: src/server/lib/errors.ts, src/server/middleware/*
 * Governs: CODE_QUALITY.md › Constants and Configuration
 */

/** Standard HTTP status codes used across MediLoom routes and middleware. */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  PAYLOAD_TOO_LARGE: 413,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_ERROR: 500,
} as const;

/** Union of supported HTTP status codes. */
export type HttpStatusCode = (typeof HTTP_STATUS)[keyof typeof HTTP_STATUS];
