/**
 * Strategy pattern interface for inter-facility transfer feasibility constraints.
 * Encapsulates donor buffer, expiry shelf-life, and cold-chain logistics checks.
 * Collaborators: src/server/features/redistribution/strategies/registry.ts
 * Governs: docs/DECISIONS.md › ADR-005 (Strategy Registry)
 */
import type { FacilityStock } from '../../../../shared/types/contracts.js';
import type { ContextProfile } from '../../../config/domain-rules.js';

/** Candidate donor-recipient transfer pair evaluated against logistics rules. */
export interface TransferCandidate {
  readonly donor: FacilityStock;
  readonly recipient: FacilityStock;
  readonly context: ContextProfile;
  readonly proposedUnits: number;
  readonly transitDays: number;
}

/** Constraint rule deciding whether a proposed inter-facility transfer is safe. */
export interface TransferConstraintStrategy {
  readonly id: string;
  isSatisfied(candidate: TransferCandidate): boolean;
}
