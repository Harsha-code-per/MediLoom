/**
 * Stockout strategy flagging medicines with critically low days of remaining cover.
 * Uses LIMITS.CRITICAL_STOCKOUT_DAYS as the single threshold constant.
 * Collaborators: src/server/config/limits.ts
 * Governs: CODE_QUALITY.md › Strategy Pattern
 */
import { LIMITS } from '../../../config/limits.js';
import type { StockoutRuleStrategy } from './types.js';

/** Triggers when predicted cover falls at or below critical stockout days. */
export const criticalRunwayStrategy: StockoutRuleStrategy = {
  id: 'critical_runway',
  label: 'Critical runway below 5 days',
  applies: ({ daysOfCover }) => daysOfCover <= LIMITS.CRITICAL_STOCKOUT_DAYS,
};
