/**
 * Pure domain service computing stockout runway forecasts and 14-day depletion trajectories.
 * Combines facility consumption rates, operational context multipliers, and Strategy Registry rules.
 * Collaborators: src/server/config/domain-rules.ts, src/server/features/stockout/strategies/registry.ts
 * Governs: PROBLEM_ALIGNMENT.md › Predictive Stockout Intelligence
 */
import type { FacilityStock, SupplyPlanRequest } from '../../../shared/types/contracts.js';
import type { RiskSeverity, StockoutForecast } from '../../../shared/types/plan-contracts.js';
import {
  DOMAIN_CONSTANTS,
  resolveContextProfile,
  type ContextProfile,
} from '../../config/domain-rules.js';
import { LIMITS } from '../../config/limits.js';
import { evaluateStockoutRules } from './strategies/registry.js';

function roundTenth(value: number): number {
  return Math.round(value * DOMAIN_CONSTANTS.PRECISION_FACTOR) / DOMAIN_CONSTANTS.PRECISION_FACTOR;
}

function roundBurn(value: number): number {
  return Math.round(value * DOMAIN_CONSTANTS.BURN_PRECISION) / DOMAIN_CONSTANTS.BURN_PRECISION;
}

function classifySeverity(daysOfCover: number, ruleCount: number): RiskSeverity {
  if (daysOfCover <= LIMITS.CRITICAL_STOCKOUT_DAYS) {
    return 'critical';
  }
  if (daysOfCover <= LIMITS.WARNING_STOCKOUT_DAYS || ruleCount > 0) {
    return 'warning';
  }
  return 'healthy';
}

function buildRunwaySeries(currentUnits: number, dailyBurn: number, horizonDays: number): number[] {
  const series: number[] = [];
  for (let day = 0; day <= horizonDays; day += 1) {
    const remaining = Math.max(0, currentUnits - dailyBurn * day);
    series.push(roundTenth(remaining));
  }
  return series;
}

function forecastSingleRecord(record: FacilityStock, context: ContextProfile): StockoutForecast {
  const adjustedDailyBurn = roundBurn(record.dailyConsumption * context.demandMultiplier);
  const daysOfCover = roundTenth(record.currentUnits / adjustedDailyBurn);
  const triggeredRules = evaluateStockoutRules({
    record,
    context,
    daysOfCover,
    adjustedDailyBurn,
  });
  const projectedStockoutDay =
    daysOfCover <= context.horizonDays ? Math.max(1, Math.ceil(daysOfCover)) : null;

  return {
    facilityId: record.facilityId,
    facilityName: record.facilityName,
    facilityType: record.facilityType,
    medicineId: record.medicineId,
    medicineName: record.medicineName,
    currentUnits: record.currentUnits,
    adjustedDailyBurn,
    daysOfCover,
    projectedStockoutDay,
    severity: classifySeverity(daysOfCover, triggeredRules.length),
    triggeredRules: [...triggeredRules],
    runwaySeries: buildRunwaySeries(record.currentUnits, adjustedDailyBurn, context.horizonDays),
  };
}

/** Predict stockout urgency and 14-day runway series sorted with highest risk first. */
export function analyzeStockouts(request: SupplyPlanRequest): StockoutForecast[] {
  const context = resolveContextProfile(request.role, request.scenario);
  return request.records
    .map((record) => forecastSingleRecord(record, context))
    .sort((a, b) => a.daysOfCover - b.daysOfCover);
}
