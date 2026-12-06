/**
 * Stockout strategy identifying cold-chain medicines exposed to logistics delays.
 * Flags temperature-sensitive stock with narrow buffer during extended transit periods.
 * Collaborators: src/server/config/limits.ts
 * Governs: PROBLEM_ALIGNMENT.md › Transportation & Storage Constraints
 */
import { LIMITS } from '../../../config/limits.js';
import type { StockoutRuleStrategy } from './types.js';

/** Triggers when cold-chain stock lacks enough buffer to absorb emergency resupply delays. */
export const coldChainRiskStrategy: StockoutRuleStrategy = {
  id: 'cold_chain_vulnerability',
  label: 'Cold-chain buffer below emergency margin',
  applies: ({ record, daysOfCover }) =>
    record.coldChainRequired && daysOfCover <= LIMITS.WARNING_STOCKOUT_DAYS,
};
