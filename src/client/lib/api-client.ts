/**
 * Timeout-enforced typed API client for communicating with the MediLoom Hono server.
 * Validates server responses with shared Zod contracts before returning them to hooks.
 * Collaborators: src/shared/types/contracts.ts, src/client/config/labels.ts
 * Governs: SECURITY.md › Boundary Validation, EFFICIENCY.md › Bounded Requests
 */
import { healthResponseSchema, type HealthResponse } from '../../shared/types/contracts.js';
import { CLIENT_LIMITS } from '../config/labels.js';

/** Fetch current server readiness from /api/health with an explicit timeout. */
export async function fetchHealthStatus(): Promise<HealthResponse> {
  const response = await fetch('/api/health', {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(CLIENT_LIMITS.REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error('Health service unavailable.');
  }
  const raw: unknown = await response.json();
  return healthResponseSchema.parse(raw);
}
