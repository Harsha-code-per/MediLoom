/**
 * Expiry strategy flagging batches expiring within critical wastage window (14 days).
 * Recommends immediate FEFO dispensing priority or local emergency clinic reallocation.
 * Collaborators: src/server/config/limits.ts
 * Governs: PROBLEM_ALIGNMENT.md › Medicine Expiry Intelligence
 */
import { LIMITS } from '../../../config/limits.js';
import type { ExpiryRuleStrategy } from './types.js';

/** Triggers when unconsumed units will expire within the critical threshold window. */
export const imminentExpiryStrategy: ExpiryRuleStrategy = {
  id: 'imminent_expiry',
  label: 'Imminent expiry within 14 days',
  actionHint: 'Prioritize FEFO dispensing immediately and alert nearby clinics.',
  applies: ({ record, atRiskExpiryUnits }) =>
    record.daysToExpiry <= LIMITS.CRITICAL_EXPIRY_DAYS && atRiskExpiryUnits > 0,
};
