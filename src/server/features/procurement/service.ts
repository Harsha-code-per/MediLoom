/**
 * Intelligent procurement planner computing reorder points and net purchase orders.
 * Accounts for consumption trends, lead times, operational context, and inbound transfers.
 * Collaborators: src/server/config/domain-rules.ts, src/shared/types/plan-contracts.ts
 * Governs: PROBLEM_ALIGNMENT.md › Intelligent Procurement Planning
 */
import type { FacilityStock, SupplyPlanRequest } from '../../../shared/types/contracts.js';
import type {
  ProcurementOrder,
  RedistributionProposal,
  RiskSeverity,
} from '../../../shared/types/plan-contracts.js';
import {
  DOMAIN_CONSTANTS,
  resolveContextProfile,
  type ContextProfile,
} from '../../config/domain-rules.js';

function buildInboundMap(transfers: readonly RedistributionProposal[]): Map<string, number> {
  const inbound = new Map<string, number>();
  for (const tx of transfers) {
    const key = `${tx.toFacilityId}::${tx.medicineId}`;
    inbound.set(key, (inbound.get(key) ?? 0) + tx.transferUnits);
  }
  return inbound;
}

function classifyOrderUrgency(netAvailable: number, reorderPoint: number): RiskSeverity {
  if (netAvailable <= reorderPoint * 0.5) {
    return 'critical';
  }
  if (netAvailable <= reorderPoint) {
    return 'warning';
  }
  return 'healthy';
}

interface OrderNumbers {
  readonly effectiveLeadTimeDays: number;
  readonly reorderPointUnits: number;
  readonly netAvailableWithInbound: number;
  readonly recommendedOrderUnits: number;
}

function computeOrderNumbers(
  record: FacilityStock,
  inboundUnits: number,
  context: ContextProfile,
): OrderNumbers {
  const adjustedBurn = record.dailyConsumption * context.demandMultiplier;
  const effectiveLeadTimeDays = Math.ceil(record.supplierLeadTimeDays * context.leadTimeMultiplier);
  const reorderPointUnits = Math.ceil(
    adjustedBurn * (effectiveLeadTimeDays + context.safetyBufferDays),
  );
  const netAvailableWithInbound = Math.round(record.currentUnits + inboundUnits);
  const cycleDays = DOMAIN_CONSTANTS.PROCUREMENT_CYCLE_DAYS + effectiveLeadTimeDays;
  const targetStock = Math.ceil(adjustedBurn * cycleDays * context.budgetOrderCapMultiplier);
  const recommendedOrderUnits =
    netAvailableWithInbound <= reorderPointUnits
      ? Math.max(0, targetStock - netAvailableWithInbound)
      : 0;
  return {
    effectiveLeadTimeDays,
    reorderPointUnits,
    netAvailableWithInbound,
    recommendedOrderUnits,
  };
}

function formatOrderReason(nums: OrderNumbers): string {
  if (nums.recommendedOrderUnits > 0) {
    return `Net stock (${String(nums.netAvailableWithInbound)}) is below reorder point (${String(nums.reorderPointUnits)}) for ${String(nums.effectiveLeadTimeDays)}d lead time.`;
  }
  return `Net stock (${String(nums.netAvailableWithInbound)}) covers lead time and safety buffer.`;
}

function computeOrderForRecord(
  record: FacilityStock,
  inboundUnits: number,
  context: ContextProfile,
): ProcurementOrder {
  const nums = computeOrderNumbers(record, inboundUnits, context);
  return {
    facilityId: record.facilityId,
    facilityName: record.facilityName,
    medicineId: record.medicineId,
    medicineName: record.medicineName,
    ...nums,
    estimatedCostInr: Math.round(nums.recommendedOrderUnits * record.unitCostInr),
    urgency: classifyOrderUrgency(nums.netAvailableWithInbound, nums.reorderPointUnits),
    reason: formatOrderReason(nums),
  };
}

/** Generate replenishment orders incorporating inbound redistribution transfers. */
export function planProcurement(
  request: SupplyPlanRequest,
  transfers: readonly RedistributionProposal[],
): ProcurementOrder[] {
  const context = resolveContextProfile(request.role, request.scenario);
  const inboundMap = buildInboundMap(transfers);
  return request.records
    .map((record) => {
      const key = `${record.facilityId}::${record.medicineId}`;
      return computeOrderForRecord(record, inboundMap.get(key) ?? 0, context);
    })
    .sort((a, b) => b.recommendedOrderUnits - a.recommendedOrderUnits);
}
