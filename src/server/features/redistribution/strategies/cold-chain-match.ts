/**
 * Redistribution constraint verifying cold-chain compatibility between facilities.
 * Permits ambient transfers freely and allows cold-chain moves under standard transit windows.
 * Collaborators: src/server/features/redistribution/strategies/types.ts
 * Governs: PROBLEM_ALIGNMENT.md › Transportation Constraints
 */
import { DOMAIN_CONSTANTS } from '../../../config/domain-rules.js';
import type { TransferConstraintStrategy } from './types.js';

/** Verify cold-chain medicines do not exceed safe mobile cold-box transit duration. */
export const coldChainTransitStrategy: TransferConstraintStrategy = {
  id: 'cold_chain_transit',
  isSatisfied: ({ donor, transitDays }) =>
    !donor.coldChainRequired || transitDays <= DOMAIN_CONSTANTS.MAX_COLD_CHAIN_TRANSIT_DAYS,
};
