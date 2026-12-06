/**
 * Redistribution constraint checking batch shelf life against estimated transit time.
 * Ensures transferred stock arrives with usable dispensing margin before expiration.
 * Collaborators: src/server/features/redistribution/strategies/types.ts
 * Governs: PROBLEM_ALIGNMENT.md › Medicine Expiry Intelligence
 */
import { DOMAIN_CONSTANTS } from '../../../config/domain-rules.js';
import type { TransferConstraintStrategy } from './types.js';

/** Verify transferred stock remains usable after transit arrival. */
export const expiryTransitWindowStrategy: TransferConstraintStrategy = {
  id: 'expiry_transit_window',
  isSatisfied: ({ donor, transitDays }) =>
    donor.daysToExpiry > transitDays + DOMAIN_CONSTANTS.MIN_SHELF_LIFE_MARGIN_DAYS,
};
