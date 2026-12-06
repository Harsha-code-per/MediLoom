/**
 * Stockout strategy checking whether remaining days of cover are shorter than supplier lead time.
 * Signals that standard procurement alone cannot prevent a stockout without redistribution.
 * Collaborators: src/server/config/domain-rules.ts
 * Governs: PROBLEM_ALIGNMENT.md › Predictive Stockout Intelligence
 */
import type { StockoutRuleStrategy } from './types.js';

/** Triggers when stock will deplete before a new supplier order can arrive. */
export const leadTimeBreachStrategy: StockoutRuleStrategy = {
  id: 'lead_time_breach',
  label: 'Runway shorter than effective supplier lead time',
  applies: ({ record, context, daysOfCover }) => {
    const effectiveLeadTime = Math.ceil(record.supplierLeadTimeDays * context.leadTimeMultiplier);
    return daysOfCover < effectiveLeadTime;
  },
};
