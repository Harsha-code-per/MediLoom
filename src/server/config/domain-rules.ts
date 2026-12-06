/**
 * Context-aware operational multipliers and domain rule thresholds.
 * Ensures changing user role or scenario produces measurable, auditable differences in plans.
 * Collaborators: features/stockout/*, features/expiry/*, features/redistribution/*, features/procurement/*
 * Governs: PROBLEM_ALIGNMENT.md › Context-Driven Decisions, CODE_QUALITY.md › Constants
 */
import type { ScenarioMode, UserRole } from '../../shared/types/contracts.js';

/** Context multipliers applied by domain engines for a given role and scenario. */
export interface ContextProfile {
  readonly demandMultiplier: number;
  readonly leadTimeMultiplier: number;
  readonly transitDaysBaseline: number;
  readonly safetyBufferDays: number;
  readonly horizonDays: number;
  readonly budgetOrderCapMultiplier: number;
}

/** Role-specific safety buffer and horizon policy table. */
export const ROLE_POLICY: Readonly<
  Record<UserRole, { readonly safetyBufferDays: number; readonly demandBias: number }>
> = {
  hospital_pharmacist: { safetyBufferDays: 7, demandBias: 1.0 },
  rural_phc_officer: { safetyBufferDays: 12, demandBias: 1.1 },
  regional_coordinator: { safetyBufferDays: 9, demandBias: 1.05 },
};

/** Scenario stress multipliers modeling surges, transport disruption, and budget caps. */
export const SCENARIO_POLICY: Readonly<
  Record<
    ScenarioMode,
    {
      readonly demandMultiplier: number;
      readonly leadTimeMultiplier: number;
      readonly transitDaysBaseline: number;
      readonly budgetOrderCapMultiplier: number;
    }
  >
> = {
  normal: {
    demandMultiplier: 1.0,
    leadTimeMultiplier: 1.0,
    transitDaysBaseline: 1,
    budgetOrderCapMultiplier: 1.0,
  },
  outbreak_surge: {
    demandMultiplier: 1.4,
    leadTimeMultiplier: 1.25,
    transitDaysBaseline: 1,
    budgetOrderCapMultiplier: 1.25,
  },
  monsoon_disruption: {
    demandMultiplier: 1.15,
    leadTimeMultiplier: 2.0,
    transitDaysBaseline: 3,
    budgetOrderCapMultiplier: 1.0,
  },
  budget_constrained: {
    demandMultiplier: 1.0,
    leadTimeMultiplier: 1.1,
    transitDaysBaseline: 1,
    budgetOrderCapMultiplier: 0.7,
  },
};

/** Domain numeric constants for forecasts and procurement calculations. */
export const DOMAIN_CONSTANTS = {
  RUNWAY_CHART_DAYS: 14,
  PROCUREMENT_CYCLE_DAYS: 21,
  ZERO_BUFFER_UNITS: 5,
  SURGE_RATE_THRESHOLD: 1.2,
  PRECISION_FACTOR: 10,
  BURN_PRECISION: 100,
  MIN_SHELF_LIFE_MARGIN_DAYS: 2,
  MAX_COLD_CHAIN_TRANSIT_DAYS: 2,
  RURAL_EXTRA_TRANSIT_DAYS: 1,
  RECIPIENT_TARGET_EXTRA_DAYS: 7,
  DONOR_MIN_EXCESS_UNITS: 5,
} as const;

/** Compute effective operational context multipliers from user role and scenario. */
export function resolveContextProfile(role: UserRole, scenario: ScenarioMode): ContextProfile {
  const roleCfg = ROLE_POLICY[role];
  const scenarioCfg = SCENARIO_POLICY[scenario];
  return {
    demandMultiplier: Number((roleCfg.demandBias * scenarioCfg.demandMultiplier).toFixed(2)),
    leadTimeMultiplier: scenarioCfg.leadTimeMultiplier,
    transitDaysBaseline: scenarioCfg.transitDaysBaseline,
    safetyBufferDays: roleCfg.safetyBufferDays,
    horizonDays: DOMAIN_CONSTANTS.RUNWAY_CHART_DAYS,
    budgetOrderCapMultiplier: scenarioCfg.budgetOrderCapMultiplier,
  };
}
