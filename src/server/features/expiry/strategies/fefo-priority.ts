/**
 * Expiry strategy enforcing FEFO rotation for batches inside the 45-day watch window.
 * Ensures pharmacy staff rotate stock prior to newer deliveries even without wastage.
 * Collaborators: src/server/config/limits.ts
 * Governs: PROBLEM_ALIGNMENT.md › Medicine Expiry Intelligence
 */
import { LIMITS } from '../../../config/limits.js';
import type { ExpiryRuleStrategy } from './types.js';

/** Triggers when batch shelf life enters the 45-day watch horizon. */
export const fefoPriorityStrategy: ExpiryRuleStrategy = {
  id: 'fefo_watch',
  label: 'Approaching expiry watch window',
  actionHint: 'Enforce First-Expired, First-Out (FEFO) shelf rotation.',
  applies: ({ record }) => record.daysToExpiry <= LIMITS.WARNING_EXPIRY_DAYS,
};
