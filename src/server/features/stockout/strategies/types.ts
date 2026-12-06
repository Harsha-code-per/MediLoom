/**
 * Strategy pattern interface for predictive stockout risk evaluation rules.
 * Allows adding new clinical supply rules by registering a module without editing engine logic.
 * Collaborators: src/server/features/stockout/strategies/registry.ts
 * Governs: docs/DECISIONS.md › ADR-005 (Strategy Registry), CODE_QUALITY.md › Open/Closed
 */
import type { FacilityStock } from '../../../../shared/types/contracts.js';
import type { ContextProfile } from '../../../config/domain-rules.js';

/** Evaluation input passed to each stockout risk strategy. */
export interface StockoutEvaluationContext {
  readonly record: FacilityStock;
  readonly context: ContextProfile;
  readonly daysOfCover: number;
  readonly adjustedDailyBurn: number;
}

/** Named strategy rule contributing a risk factor when a supply condition applies. */
export interface StockoutRuleStrategy {
  readonly id: string;
  readonly label: string;
  applies(evalCtx: StockoutEvaluationContext): boolean;
}
