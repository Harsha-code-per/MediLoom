/**
 * Timeout-enforced typed API client for MediLoom intelligence, triage, and transfer routes.
 * Unifies request bounds, timeouts, and Zod contract validation across every browser call.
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

interface ApiRequestOptions<T> {
  readonly url: string;
  readonly method: 'GET' | 'POST';
  readonly body?: unknown;
  readonly errorMessage: string;
  readonly schema?: { parse(v: unknown): T };
}

async function requestApi<T>(options: ApiRequestOptions<T>): Promise<T | undefined> {
  const hasBody = options.body !== undefined;
  const response = await fetch(options.url, {
    method: options.method,
    headers: hasBody
      ? { 'Content-Type': 'application/json', Accept: 'application/json' }
      : { Accept: 'application/json' },
    ...(hasBody ? { body: JSON.stringify(options.body) } : {}),
    signal: AbortSignal.timeout(CLIENT_LIMITS.REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(options.errorMessage);
  }
  if (!options.schema) {
    return undefined;
  }
  const raw: unknown = await response.json();
  return options.schema.parse(raw);
}

/** Fetch current server readiness from /api/health with an explicit timeout. */
export async function fetchHealthStatus(): Promise<HealthResponse> {
  const result = await requestApi({
    url: '/api/health',
    method: 'GET',
    errorMessage: 'Health service unavailable.',
    schema: healthResponseSchema,
  });
  return healthResponseSchema.parse(result);
}

/** Request full supply intelligence analysis from POST /api/intelligence/plan. */
export async function requestSupplyPlan(payload: SupplyPlanRequest): Promise<SupplyPlanResponse> {
  const result = await requestApi({
    url: '/api/intelligence/plan',
    method: 'POST',
    body: payload,
    errorMessage: 'Supply service request could not be completed.',
    schema: supplyPlanResponseSchema,
  });
  return supplyPlanResponseSchema.parse(result);
}

/** Classify an unstructured ward alert via POST /api/intelligence/triage. */
export async function requestWardTriage(note: string, locale: Locale): Promise<WardTriageResponse> {
  const result = await requestApi({
    url: '/api/intelligence/triage',
    method: 'POST',
    body: { note, locale },
    errorMessage: 'Supply service request could not be completed.',
    schema: wardTriageResponseSchema,
  });
  return wardTriageResponseSchema.parse(result);
}

/** Persist a transfer authorization status via POST /api/redistribution/decisions. */
export async function saveTransferDecision(input: TransferActionInput): Promise<void> {
  await requestApi({
    url: '/api/redistribution/decisions',
    method: 'POST',
    body: input,
    errorMessage: 'Could not save transfer authorization.',
  });
}
