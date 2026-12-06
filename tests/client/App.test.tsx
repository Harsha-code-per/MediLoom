import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/client/App.js';

const mockPlan = {
  role: 'hospital_pharmacist',
  scenario: 'normal',
  locale: 'en',
  summaryMetrics: {
    totalRecords: 1,
    criticalStockouts: 1,
    atRiskExpiryUnits: 40,
    totalTransfersProposed: 1,
    totalUnitsRedistributed: 13,
    totalProcurementCostInr: 1800,
  },
  stockouts: [
    {
      facilityId: 'fac-a',
      facilityName: 'Facility A',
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
      facilityName: 'Facility B',
      medicineId: 'med-x',
      medicineName: 'Medicine X',
      currentUnits: 100,
      daysToExpiry: 22,
      projectedConsumableUnits: 44,
      atRiskExpiryUnits: 56,
      atRiskValueInr: 2520,
      severity: 'warning',
      recommendedAction: 'Redistribute at-risk surplus to deficit facilities.',
      triggeredRules: ['Approaching expiry watch window'],
    },
  ],
  transfers: [
    {
      id: 'med-x-fac-b-to-fac-a',
      medicineId: 'med-x',
      medicineName: 'Medicine X',
      fromFacilityId: 'fac-b',
      fromFacilityName: 'Facility B',
      toFacilityId: 'fac-a',
      toFacilityName: 'Facility A',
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
      facilityName: 'Facility A',
      medicineId: 'med-x',
      medicineName: 'Medicine X',
      effectiveLeadTimeDays: 6,
      reorderPointUnits: 17,
      netAvailableWithInbound: 18,
      recommendedOrderUnits: 0,
      estimatedCostInr: 0,
      urgency: 'healthy',
      reason: 'Net stock covers lead time.',
    },
  ],
  narrative: {
    summary: 'Facility A runs out of Medicine X in 4 days.',
    rootCause: 'Daily burn exceeds remaining stock.',
    prioritizedAction: 'Approve 13-unit transfer from Facility B.',
    source: 'deterministic_fallback',
  },
};

function resolveMockHref(url: string | URL | Request): string {
  if (typeof url === 'string') {
    return url;
  }
  return url instanceof URL ? url.toString() : url.url;
}

function stubSupplyFetch() {
  return vi.fn((url: string | URL | Request) => {
    const href = resolveMockHref(url);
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
          { status: 200 },
        ),
      );
    }
    if (href.includes('/api/intelligence/triage')) {
      return Promise.resolve(
        new Response(
          JSON.stringify({
            suggestedRole: 'rural_phc_officer',
            suggestedScenario: 'monsoon_disruption',
            urgencyNote: 'Monsoon disruption applied',
            extractedMedicineHint: null,
            source: 'deterministic_fallback',
          }),
          { status: 200 },
        ),
      );
    }
    return Promise.resolve(new Response(JSON.stringify(mockPlan), { status: 200 }));
  });
}

describe('MediLoom App shell and workbench integration', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('loads readiness, renders verdict brief, and toggles Hindi language', async () => {
    vi.stubGlobal('fetch', stubSupplyFetch());
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Supply intelligence engine ready');
    });
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Decision Intelligence Brief' })).toBeVisible();
    });

    await user.click(screen.getByRole('button', { name: 'Open Supply Workbench' }));
    await user.click(screen.getByRole('button', { name: 'हिन्दी में देखें' }));
    expect(document.documentElement.lang).toBe('hi');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('आवश्यक दवाओं');

    await user.click(screen.getByRole('button', { name: 'Switch to English' }));
    expect(document.documentElement.lang).toBe('en');
  });

  it('shows offline status when /api/health fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Offline deterministic mode active');
    });
  });
});
