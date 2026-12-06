/**
 * HTTP routes for proposing inter-facility redistributions and recording staff approvals.
 * Persists authorization states behind TransferRepository port.
 * Collaborators: src/server/middleware/validate.ts, src/server/types/ports.ts
 * Governs: PROBLEM_ALIGNMENT.md › Transfer Authorization Workflow, SECURITY.md › Boundary Validation
 */
import { Hono } from 'hono';
import { supplyPlanRequestSchema } from '../../../shared/types/contracts.js';
import { transferActionSchema } from '../../../shared/types/plan-contracts.js';
import { HTTP_STATUS } from '../../config/http.js';
import type { Logger } from '../../lib/logger.js';
import { getValidatedBody, validateBody } from '../../middleware/validate.js';
import type { ClockPort, TransferRepository } from '../../types/ports.js';
import { proposeRedistributions } from './service.js';

/** Dependencies required by the redistribution router. */
export interface RedistributionRouteDeps {
  readonly logger: Logger;
  readonly repository: TransferRepository;
  readonly clock: ClockPort;
}

/** Create router for redistribution proposals and authorization decisions. */
export function createRedistributionRoutes(deps: RedistributionRouteDeps): Hono {
  const router = new Hono();

  router.post('/propose', validateBody(supplyPlanRequestSchema, deps.logger), (c) => {
    const request = getValidatedBody(c, supplyPlanRequestSchema);
    return c.json({ transfers: proposeRedistributions(request) });
  });

  router.get('/decisions', async (c) => {
    const decisions = await deps.repository.list();
    return c.json({ decisions });
  });

  router.post('/decisions', validateBody(transferActionSchema, deps.logger), async (c) => {
    const input = getValidatedBody(c, transferActionSchema);
    const saved = await deps.repository.save({
      ...input,
      updatedAt: deps.clock.now().toISOString(),
    });
    return c.json({ decision: saved }, HTTP_STATUS.CREATED);
  });

  return router;
}
