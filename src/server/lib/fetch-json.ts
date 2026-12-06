/**
 * Timeout-enforced HTTP JSON fetch helper for external server integrations.
 * Guarantees every outbound network request carries a bounded AbortSignal timeout.
 * Collaborators: src/server/config/limits.ts, src/server/services/*
 * Governs: CODE_QUALITY.md › Network Timeouts, EFFICIENCY.md › Upstream Guardrails
 */
import { LIMITS } from '../config/limits.js';
import { AppError } from './errors.js';
import { HTTP_STATUS } from '../config/http.js';

/** Perform a JSON fetch bounded by AbortSignal.timeout and throw AppError on failure. */
export async function fetchJsonWithTimeout<T>(
  url: string,
  init: RequestInit = {},
  timeoutMs: number = LIMITS.HTTP_TIMEOUT_MS,
): Promise<T> {
  const response = await fetch(url, {
    ...init,
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) {
    throw new AppError(
      HTTP_STATUS.INTERNAL_ERROR,
      'UPSTREAM_ERROR',
      'Upstream service request failed.',
    );
  }
  return (await response.json()) as T;
}
