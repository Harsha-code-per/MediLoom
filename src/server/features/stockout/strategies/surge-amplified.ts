/**
 * Stockout strategy detecting surge-amplified depletion under elevated demand scenarios.
 * Highlights facilities whose burn rate exceeds normal baseline thresholds.
 * Collaborators: src/server/config/domain-rules.ts
 * Governs: PROBLEM_ALIGNMENT.md › Predictive Stockout Intelligence
 */
import { DOMAIN_CONSTANTS } from '../../../config/domain-rules.js';
import { LIMITS } from '../../../config/limits.js';
import type { StockoutRuleStrategy } from './types.js';

/** Triggers when context demand multiplier amplifies burn while stock sits in warning range. */
export const surgeAmplifiedStrategy: StockoutRuleStrategy = {
  id: 'surge_amplified',
  label: 'Demand surge accelerates depletion',
  applies: ({ context, daysOfCover }) =>
    context.demandMultiplier >= DOMAIN_CONSTANTS.SURGE_RATE_THRESHOLD &&
    daysOfCover <= LIMITS.WARNING_STOCKOUT_DAYS,
};
