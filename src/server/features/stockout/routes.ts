/**
 * HTTP route handler exposing predictive stockout analysis at POST /api/stockout/analyze.
 * Validates input boundaries using Zod middleware before invoking the pure forecast service.
 * Collaborators: src/server/middleware/validate.ts, src/server/features/stockout/service.ts
 * Governs: SECURITY.md › Boundary Validation
 */
import { Hono } from 'hono';
import { supplyPlanRequestSchema } from '../../../shared/types/contracts.js';
import type { Logger } from '../../lib/logger.js';
import { getValidatedBody, validateBody } from '../../middleware/validate.js';
import { analyzeStockouts } from './service.js';

/** Create router for predictive stockout forecasting endpoints. */
export function createStockoutRoutes(logger: Logger): Hono {
  const router = new Hono();

  router.post('/analyze', validateBody(supplyPlanRequestSchema, logger), (c) => {
    const request = getValidatedBody(c, supplyPlanRequestSchema);
    return c.json({ stockouts: analyzeStockouts(request) });
  });

  return router;
}
