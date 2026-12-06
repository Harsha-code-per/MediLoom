/**
 * Pure FEFO expiry intelligence service computing projected wastage units and INR exposure.
 * Identifies batches that will expire before local consumption under active demand context.
 * Collaborators: src/server/config/domain-rules.ts, src/server/features/expiry/strategies/registry.ts
 * Governs: PROBLEM_ALIGNMENT.md › Medicine Expiry Intelligence
 */
import type { FacilityStock, SupplyPlanRequest } from '../../../shared/types/contracts.js';
import type { ExpiryRisk, RiskSeverity } from '../../../shared/types/plan-contracts.js';
import { resolveContextProfile, type ContextProfile } from '../../config/domain-rules.js';
import { LIMITS } from '../../config/limits.js';
import { evaluateExpiryRules } from './strategies/registry.js';

function classifyExpirySeverity(daysToExpiry: number, atRiskUnits: number): RiskSeverity {
  if (atRiskUnits > 0 && daysToExpiry <= LIMITS.CRITICAL_EXPIRY_DAYS) {
    return 'critical';
  }
  if (atRiskUnits > 0 || daysToExpiry <= LIMITS.WARNING_EXPIRY_DAYS) {
    return 'warning';
  }
  return 'healthy';
}

function assessSingleLot(record: FacilityStock, context: ContextProfile): ExpiryRisk {
  const adjustedDailyBurn = record.dailyConsumption * context.demandMultiplier;
  const projectedConsumableUnits = Math.floor(adjustedDailyBurn * record.daysToExpiry);
  const atRiskExpiryUnits = Math.max(0, Math.round(record.currentUnits - projectedConsumableUnits));
  const atRiskValueInr = Math.round(atRiskExpiryUnits * record.unitCostInr);
  const outcome = evaluateExpiryRules({ record, context, atRiskExpiryUnits });

  return {
    facilityId: record.facilityId,
    facilityName: record.facilityName,
    medicineId: record.medicineId,
    medicineName: record.medicineName,
    currentUnits: record.currentUnits,
    daysToExpiry: record.daysToExpiry,
    projectedConsumableUnits,
    atRiskExpiryUnits,
    atRiskValueInr,
    severity: classifyExpirySeverity(record.daysToExpiry, atRiskExpiryUnits),
    recommendedAction: outcome.recommendedAction,
    triggeredRules: [...outcome.triggeredRules],
  };
}

/** Evaluate expiry risk across all inventory records sorted by highest wastage risk first. */
export function analyzeExpiryRisk(request: SupplyPlanRequest): ExpiryRisk[] {
  const context = resolveContextProfile(request.role, request.scenario);
  return request.records
    .map((record) => assessSingleLot(record, context))
    .sort((a, b) => b.atRiskExpiryUnits - a.atRiskExpiryUnits || a.daysToExpiry - b.daysToExpiry);
}
