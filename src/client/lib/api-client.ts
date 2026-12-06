/**
 * Timeout-enforced typed API client for MediLoom intelligence, triage, and transfer routes.
 * Validates server payloads against shared Zod contracts at the client boundary.
 * Collaborators: src/shared/types/contracts.ts, src/shared/types/plan-contracts.ts
 * Governs: SECURITY.md › Boundary Validation, EFFICIENCY.md › Bounded Requests
 */
import {
  healthResponseSchema,
  type HealthResponse,
  type Locale,
  type SupplyPlanRequest,
} from '../../shared/types/contracts.js';
import {
  supplyPlanResponseSchema,
  wardTriageResponseSchema,
  type SupplyPlanResponse,
  type TransferActionInput,
  type WardTriageResponse,
} from '../../shared/types/plan-contracts.js';
import { CLIENT_LIMITS } from '../config/labels.js';

async function postJson<T>(
  url: string,
  body: unknown,
  schema: { parse(v: unknown): T },
): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(CLIENT_LIMITS.REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error('Supply service request could not be completed.');
  }
  const raw: unknown = await response.json();
  return schema.parse(raw);
}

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

/** Request full supply intelligence analysis from POST /api/intelligence/plan. */
export function requestSupplyPlan(payload: SupplyPlanRequest): Promise<SupplyPlanResponse> {
  return postJson('/api/intelligence/plan', payload, supplyPlanResponseSchema);
}

/** Classify an unstructured ward alert via POST /api/intelligence/triage. */
export function requestWardTriage(note: string, locale: Locale): Promise<WardTriageResponse> {
  return postJson('/api/intelligence/triage', { note, locale }, wardTriageResponseSchema);
}

/** Persist a transfer authorization status via POST /api/redistribution/decisions. */
export async function saveTransferDecision(input: TransferActionInput): Promise<void> {
  const response = await fetch('/api/redistribution/decisions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(input),
    signal: AbortSignal.timeout(CLIENT_LIMITS.REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error('Could not save transfer authorization.');
  }
}
