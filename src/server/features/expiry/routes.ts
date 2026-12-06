/**
 * HTTP route handler exposing FEFO expiry intelligence at POST /api/expiry/analyze.
 * Validates input payload via Zod middleware before executing pure expiry computations.
 * Collaborators: src/server/middleware/validate.ts, src/server/features/expiry/service.ts
 * Governs: SECURITY.md › Boundary Validation
 */
import { Hono } from 'hono';
import { supplyPlanRequestSchema } from '../../../shared/types/contracts.js';
import type { Logger } from '../../lib/logger.js';
import { getValidatedBody, validateBody } from '../../middleware/validate.js';
import { analyzeExpiryRisk } from './service.js';

/** Create router for medicine expiry intelligence endpoints. */
export function createExpiryRoutes(logger: Logger): Hono {
  const router = new Hono();

  router.post('/analyze', validateBody(supplyPlanRequestSchema, logger), (c) => {
    const request = getValidatedBody(c, supplyPlanRequestSchema);
    return c.json({ expiries: analyzeExpiryRisk(request) });
  });

  return router;
}
