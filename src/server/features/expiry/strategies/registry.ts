/**
 * Strategy Registry for FEFO expiry evaluation rules.
 * Evaluates registered expiry rules in priority order to surface risks and recommended actions.
 * Collaborators: src/server/features/expiry/service.ts
 * Governs: docs/DECISIONS.md › ADR-005 (Strategy Registry)
 */
import { fefoPriorityStrategy } from './fefo-priority.js';
import { imminentExpiryStrategy } from './imminent-expiry.js';
import { transferEligibleStrategy } from './transfer-eligible.js';
import type { ExpiryEvaluationContext, ExpiryRuleStrategy } from './types.js';

const EXPIRY_STRATEGIES: readonly ExpiryRuleStrategy[] = [
  imminentExpiryStrategy,
  transferEligibleStrategy,
  fefoPriorityStrategy,
];

/** Result of running all registered expiry strategies on a single stock batch. */
export interface ExpiryRuleOutcome {
  readonly triggeredRules: readonly string[];
  readonly recommendedAction: string;
}

/** Evaluate expiry strategies and return triggered rule labels and primary action. */
export function evaluateExpiryRules(evalCtx: ExpiryEvaluationContext): ExpiryRuleOutcome {
  const matched = EXPIRY_STRATEGIES.filter((strategy) => strategy.applies(evalCtx));
  const primary = matched[0];
  return {
    triggeredRules: matched.map((strategy) => strategy.label),
    recommendedAction: primary ? primary.actionHint : 'Stock consumes safely before expiry.',
  };
}
