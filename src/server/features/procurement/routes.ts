/**
 * HTTP route handler exposing procurement planning at POST /api/procurement/plan.
 * Runs redistribution matching first so purchase orders reflect inbound transfers.
 * Collaborators: src/server/features/redistribution/service.ts, src/server/features/procurement/service.ts
 * Governs: PROBLEM_ALIGNMENT.md › Intelligent Procurement Planning
 */
import { Hono } from 'hono';
import { supplyPlanRequestSchema } from '../../../shared/types/contracts.js';
import type { Logger } from '../../lib/logger.js';
import { getValidatedBody, validateBody } from '../../middleware/validate.js';
import { proposeRedistributions } from '../redistribution/service.js';
import { planProcurement } from './service.js';

/** Create router for intelligent procurement recommendations. */
export function createProcurementRoutes(logger: Logger): Hono {
  const router = new Hono();

  router.post('/plan', validateBody(supplyPlanRequestSchema, logger), (c) => {
    const request = getValidatedBody(c, supplyPlanRequestSchema);
    const transfers = proposeRedistributions(request);
    return c.json({ procurement: planProcurement(request, transfers) });
  });

  return router;
}
