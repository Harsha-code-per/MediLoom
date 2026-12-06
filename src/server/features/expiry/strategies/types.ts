/**
 * Strategy pattern contract for FEFO medicine expiry mitigation rules.
 * Separates individual wastage classification criteria from batch calculation.
 * Collaborators: src/server/features/expiry/strategies/registry.ts
 * Governs: docs/DECISIONS.md › ADR-005 (Strategy Registry), PROBLEM_ALIGNMENT.md › Expiry Intelligence
 */
import type { FacilityStock } from '../../../../shared/types/contracts.js';
import type { ContextProfile } from '../../../config/domain-rules.js';

/** Computed lot metrics supplied to each expiry mitigation strategy. */
export interface ExpiryEvaluationContext {
  readonly record: FacilityStock;
  readonly context: ContextProfile;
  readonly atRiskExpiryUnits: number;
}

/** Strategy rule identifying an expiry hazard or mitigation eligibility. */
export interface ExpiryRuleStrategy {
  readonly id: string;
  readonly label: string;
  readonly actionHint: string;
  applies(evalCtx: ExpiryEvaluationContext): boolean;
}
