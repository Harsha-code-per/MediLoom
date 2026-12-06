/**
 * Request body size guard and Zod schema validation middleware.
 * Rejects oversized payloads with 413 and malformed JSON or schemas with 400.
 * Collaborators: src/server/config/limits.ts, src/server/lib/errors.ts
 * Governs: SECURITY.md › Input Validation, CODE_QUALITY.md › Boundary Parsing
 */
import type { Context, MiddlewareHandler } from 'hono';
import type { ZodType } from 'zod';
import { LIMITS } from '../config/limits.js';
import { AppError } from '../lib/errors.js';
import type { Logger } from '../lib/logger.js';

const VALIDATED_BODY_KEY = 'validatedBody';

/** Options for bounded JSON body parsing. */
export interface ParseBoundedOptions<T> {
  readonly schema: ZodType<T>;
  readonly logger: Logger;
  readonly maxBytes?: number;
}

async function readBoundedText(c: Context, maxBytes: number): Promise<string> {
  const contentLength = Number(c.req.header('content-length') ?? '0');
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    throw AppError.payloadTooLarge('Request payload exceeds maximum allowed size.');
  }
  const rawText = await c.req.text();
  if (Buffer.byteLength(rawText, 'utf8') > maxBytes) {
    throw AppError.payloadTooLarge('Request payload exceeds maximum allowed size.');
  }
  return rawText;
}

/** Read and parse a JSON body within maxBytes, throwing typed AppErrors on violation. */
export async function parseBoundedJson<T>(c: Context, options: ParseBoundedOptions<T>): Promise<T> {
  const maxBytes = options.maxBytes ?? LIMITS.BODY_MAX_BYTES;
  const rawText = await readBoundedText(c, maxBytes);
  let decoded: unknown;
  try {
    decoded = JSON.parse(rawText);
  } catch (err) {
    options.logger.warn('malformed_json_body', {
      error: err instanceof Error ? err.message : 'unknown',
    });
    throw AppError.badRequest('Malformed JSON request body.');
  }
  const parsed = options.schema.safeParse(decoded);
  if (!parsed.success) {
    throw AppError.badRequest('Request validation failed.');
  }
  return parsed.data;
}

/** Middleware storing validated payload on context under validatedBody. */
export function validateBody<T>(schema: ZodType<T>, logger: Logger): MiddlewareHandler {
  return async (c, next) => {
    const data = await parseBoundedJson(c, { schema, logger });
    c.set(VALIDATED_BODY_KEY, data);
    await next();
  };
}

/** Retrieve and type-narrow the pre-validated request body stored by validateBody. */
export function getValidatedBody<T>(c: Context, schema: ZodType<T>): T {
  return schema.parse(c.get(VALIDATED_BODY_KEY));
}
