/**
 * HTTP routes for unified supply intelligence planning and plain-language ward alert triage.
 * Enforces Zod validation at boundaries before invoking intelligence facade or triage port.
 * Collaborators: src/server/features/intelligence/service.ts, src/server/types/ports.ts
 * Governs: SECURITY.md › Boundary Validation, PROBLEM_ALIGNMENT.md › AI Decision Intelligence
 */
import { Hono } from 'hono';
import { supplyPlanRequestSchema } from '../../../shared/types/contracts.js';
import { wardTriageRequestSchema } from '../../../shared/types/plan-contracts.js';
import type { Logger } from '../../lib/logger.js';
import { getValidatedBody, validateBody } from '../../middleware/validate.js';
import type { AiInsightPort, WardTriagePort } from '../../types/ports.js';
import { generateSupplyPlan } from './service.js';

/** Dependencies injected into the intelligence router. */
export interface IntelligenceRouteDeps {
  readonly logger: Logger;
  readonly insightPort: AiInsightPort;
  readonly triagePort: WardTriagePort;
}

/** Create router for /api/intelligence/plan and /api/intelligence/triage. */
export function createIntelligenceRoutes(deps: IntelligenceRouteDeps): Hono {
  const router = new Hono();

  router.post('/plan', validateBody(supplyPlanRequestSchema, deps.logger), async (c) => {
    const request = getValidatedBody(c, supplyPlanRequestSchema);
    const plan = await generateSupplyPlan(request, deps.insightPort);
    return c.json(plan);
  });

  router.post('/triage', validateBody(wardTriageRequestSchema, deps.logger), async (c) => {
    const request = getValidatedBody(c, wardTriageRequestSchema);
    const assessment = await deps.triagePort.triage(request.note, request.locale);
    return c.json(assessment);
  });

  return router;
}
