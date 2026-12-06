/**
 * Strategy Registry validating transfer candidates and estimating facility-pair transit times.
 * Combines safety buffer, shelf-life margin, and cold-chain rules in one registry.
 * Collaborators: src/server/features/redistribution/service.ts
 * Governs: docs/DECISIONS.md › ADR-005 (Strategy Registry)
 */
import type { FacilityStock } from '../../../../shared/types/contracts.js';
import { DOMAIN_CONSTANTS, type ContextProfile } from '../../../config/domain-rules.js';
import { coldChainTransitStrategy } from './cold-chain-match.js';
import { donorSafetyBufferStrategy } from './donor-safety-buffer.js';
import { expiryTransitWindowStrategy } from './expiry-transit-window.js';
import type { TransferCandidate, TransferConstraintStrategy } from './types.js';

const TRANSFER_CONSTRAINTS: readonly TransferConstraintStrategy[] = [
  donorSafetyBufferStrategy,
  expiryTransitWindowStrategy,
  coldChainTransitStrategy,
];

/** Estimate inter-facility transit duration from facility tiers and scenario baseline. */
export function estimateTransitDays(
  donor: FacilityStock,
  recipient: FacilityStock,
  context: ContextProfile,
): number {
  const involvesRural =
    donor.facilityType === 'rural_phc' || recipient.facilityType === 'rural_phc';
  return (
    context.transitDaysBaseline + (involvesRural ? DOMAIN_CONSTANTS.RURAL_EXTRA_TRANSIT_DAYS : 0)
  );
}

/** Check whether all registered transfer safety constraints are satisfied. */
export function isTransferFeasible(candidate: TransferCandidate): boolean {
  return TRANSFER_CONSTRAINTS.every((constraint) => constraint.isSatisfied(candidate));
}
