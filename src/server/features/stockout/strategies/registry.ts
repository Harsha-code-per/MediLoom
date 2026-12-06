/**
 * Strategy Registry collecting all stockout evaluation rules in deterministic priority order.
 * Implements the Open/Closed Principle for stockout risk classification.
 * Collaborators: src/server/features/stockout/service.ts
 * Governs: docs/DECISIONS.md › ADR-005 (Strategy Registry)
 */
import { coldChainRiskStrategy } from './cold-chain-risk.js';
import { criticalRunwayStrategy } from './critical-runway.js';
import { leadTimeBreachStrategy } from './lead-time-breach.js';
import { surgeAmplifiedStrategy } from './surge-amplified.js';
import type { StockoutEvaluationContext, StockoutRuleStrategy } from './types.js';

const STOCKOUT_STRATEGIES: readonly StockoutRuleStrategy[] = [
  criticalRunwayStrategy,
  leadTimeBreachStrategy,
  surgeAmplifiedStrategy,
  coldChainRiskStrategy,
];

/** Evaluate all registered stockout strategies and return triggered rule labels. */
export function evaluateStockoutRules(evalCtx: StockoutEvaluationContext): readonly string[] {
  return STOCKOUT_STRATEGIES.filter((strategy) => strategy.applies(evalCtx)).map(
    (strategy) => strategy.label,
  );
}
