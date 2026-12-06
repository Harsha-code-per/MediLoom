import { vi } from 'vitest';
import { HTTP_STATUS } from '../../src/server/config/http.js';
import type { SupplyPlanResponse } from '../../src/shared/types/plan-contracts.js';

export const mockSupplyPlan: SupplyPlanResponse = {
  role: 'hospital_pharmacist',
  scenario: 'normal',
  locale: 'en',
  summaryMetrics: {
    totalRecords: 1,
    criticalStockouts: 1,
    atRiskExpiryUnits: 56,
    totalTransfersProposed: 1,
    totalUnitsRedistributed: 13,
    totalProcurementCostInr: 1800,
  },
  stockouts: [
    {
      facilityId: 'fac-a',
      facilityName: 'Facility A District Referral',
      facilityType: 'tertiary_hospital',
      medicineId: 'med-x',
      medicineName: 'Medicine X',
      currentUnits: 5,
      adjustedDailyBurn: 1.25,
      daysOfCover: 4,
      projectedStockoutDay: 4,
      severity: 'critical',
      triggeredRules: ['Critical runway below 5 days'],
      runwaySeries: [5, 3.8, 2.5, 1.3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
  ],
  expiries: [
    {
      facilityId: 'fac-b',
      facilityName: 'Facility B Community Warehouse',
      medicineId: 'med-x',
      medicineName: 'Medicine X',
      currentUnits: 100,
      daysToExpiry: 22,
      projectedConsumableUnits: 44,
      atRiskExpiryUnits: 56,
      atRiskValueInr: 2520,
      severity: 'warning',
      recommendedAction: 'Redistribute at-risk surplus.',
      triggeredRules: [],
    },
  ],
  transfers: [
    {
      id: 'med-x-fac-b-to-fac-a',
      medicineId: 'med-x',
      medicineName: 'Medicine X',
      fromFacilityId: 'fac-b',
      fromFacilityName: 'Facility B Community Warehouse',
      toFacilityId: 'fac-a',
      toFacilityName: 'Facility A District Referral',
      transferUnits: 13,
      donorDaysAfterTransfer: 43.5,
      recipientDaysAfterTransfer: 14.4,
      estimatedTransitDays: 1,
      preventsExpiryUnits: 13,
      coldChainCompliant: true,
      rationale: 'Transfers 13 units before expiry.',
      status: 'proposed',
    },
  ],
  procurement: [
    {
      facilityId: 'fac-a',
      facilityName: 'Facility A District Referral',
      medicineId: 'med-x',
      medicineName: 'Medicine X',
      effectiveLeadTimeDays: 6,
      reorderPointUnits: 17,
      netAvailableWithInbound: 18,
      recommendedOrderUnits: 20,
      estimatedCostInr: 900,
      urgency: 'warning',
      reason: 'Below reorder point.',
    },
  ],
  narrative: {
    summary: 'Facility A needs Medicine X.',
    rootCause: 'Burn outpaces stock.',
    prioritizedAction: 'Transfer 13 units.',
    source: 'gemini',
  },
};

export type FetchTarget = string | URL | Request;

export function resolveFetchHref(url: FetchTarget): string {
  if (typeof url === 'string') {
    return url;
  }
  return url instanceof URL ? url.toString() : url.url;
}

export function stubWorkspaceFetch(options?: {
  readonly plan?: SupplyPlanResponse;
  readonly triageFail?: boolean;
}) {
  const planBody = options?.plan ?? mockSupplyPlan;
  return vi.fn((url: FetchTarget) => {
    const href = resolveFetchHref(url);
    if (href.includes('/api/health')) {
      return Promise.resolve(
        new Response(
          JSON.stringify({
            status: 'ok',
            service: 'mediloom',
            aiConfigured: false,
            persistence: 'memory',
            timestamp: '2026-12-06T04:00:00.000Z',
          }),
          { status: HTTP_STATUS.OK },
        ),
      );
    }
    if (href.includes('/api/intelligence/triage')) {
      if (options?.triageFail) {
        return Promise.resolve(
          new Response('triage error', { status: HTTP_STATUS.INTERNAL_ERROR }),
        );
      }
      return Promise.resolve(
        new Response(
          JSON.stringify({
            suggestedRole: 'rural_phc_officer',
            suggestedScenario: 'monsoon_disruption',
            urgencyNote: 'Monsoon road alert active',
            extractedMedicineHint: null,
            source: 'deterministic_fallback',
          }),
          { status: HTTP_STATUS.OK },
        ),
      );
    }
    if (href.includes('/api/redistribution/decisions')) {
      return Promise.resolve(
        new Response(JSON.stringify({ decision: {} }), { status: HTTP_STATUS.CREATED }),
      );
    }
    return Promise.resolve(new Response(JSON.stringify(planBody), { status: HTTP_STATUS.OK }));
  });
}
