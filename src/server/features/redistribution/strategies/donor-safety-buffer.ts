/**
 * Redistribution constraint ensuring donor facilities keep a safe reserve buffer.
 * Prevents creating a secondary shortage at the sending clinic.
 * Collaborators: src/server/features/redistribution/strategies/types.ts
 * Governs: PROBLEM_ALIGNMENT.md › Smart Resource Redistribution
 */
import type { TransferConstraintStrategy } from './types.js';

/** Verify donor keeps at least context.safetyBufferDays of cover post-transfer. */
export const donorSafetyBufferStrategy: TransferConstraintStrategy = {
  id: 'donor_safety_buffer',
  isSatisfied: ({ donor, context, proposedUnits }) => {
    const donorBurn = donor.dailyConsumption * context.demandMultiplier;
    const remainingUnits = donor.currentUnits - proposedUnits;
    return remainingUnits / donorBurn >= context.safetyBufferDays;
  },
};
