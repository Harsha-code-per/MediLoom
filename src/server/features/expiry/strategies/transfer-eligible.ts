/**
 * Expiry strategy identifying surplus near-expiry lots eligible for inter-facility transfer.
 * Checks that remaining shelf life exceeds baseline logistics transit duration.
 * Collaborators: src/server/config/domain-rules.ts
 * Governs: PROBLEM_ALIGNMENT.md › Smart Resource Redistribution
 */
import type { ExpiryRuleStrategy } from './types.js';

const MIN_SHELF_LIFE_MARGIN_DAYS = 2;

/** Triggers when excess stock can safely reach a high-demand facility before expiration. */
export const transferEligibleStrategy: ExpiryRuleStrategy = {
  id: 'transfer_eligible',
  label: 'Surplus exceeds local consumption before expiry',
  actionHint: 'Redistribute at-risk surplus to deficit facilities before shelf-life loss.',
  applies: ({ record, context, atRiskExpiryUnits }) =>
    atRiskExpiryUnits > 0 &&
    record.daysToExpiry > context.transitDaysBaseline + MIN_SHELF_LIFE_MARGIN_DAYS,
};
