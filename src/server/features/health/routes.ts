/**
 * Health check feature route exposing live service readiness and configured adapters.
 * Uses /api/health because Cloud Run reserves /healthz for platform probes.
 * Collaborators: src/shared/types/contracts.ts, src/server/types/ports.ts
 * Governs: EFFICIENCY.md › Scale-to-Zero Readiness
 */
import { Hono } from 'hono';
import { healthResponseSchema } from '../../../shared/types/contracts.js';
import type { ClockPort } from '../../types/ports.js';

/** Dependencies required by the health route handler. */
export interface HealthRouteDeps {
  readonly aiConfigured: boolean;
  readonly persistence: 'memory' | 'firestore';
  readonly clock: ClockPort;
}

/** Create the /api/health router reporting readiness without calling upstream AI. */
export function createHealthRoutes(deps: HealthRouteDeps): Hono {
  const router = new Hono();

  router.get('/', (c) => {
    const payload = healthResponseSchema.parse({
      status: 'ok',
      service: 'mediloom',
      aiConfigured: deps.aiConfigured,
      persistence: deps.persistence,
      timestamp: deps.clock.now().toISOString(),
    });
    return c.json(payload);
  });

  return router;
}
