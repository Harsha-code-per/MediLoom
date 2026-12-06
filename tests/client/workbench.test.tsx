import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NetworkGraphSvg } from '../../src/client/components/redistribution/NetworkGraphSvg.js';
import { SupplyWorkbench } from '../../src/client/components/workbench/SupplyWorkbench.js';
import { saveTransferDecision } from '../../src/client/lib/api-client.js';

const mockPlan = {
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

type FetchTarget = string | URL | Request;

function resolveHref(url: FetchTarget): string {
  if (typeof url === 'string') {
    return url;
  }
  return url instanceof URL ? url.toString() : url.url;
}

describe('SupplyWorkbench interactive flows', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('drives context switches, ward triage validation, approvals, unit edits, and manifest export', async () => {
    const fetchMock = vi.fn((url: FetchTarget) => {
      const href = resolveHref(url);
      if (href.includes('/api/intelligence/triage')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              suggestedRole: 'rural_phc_officer',
              suggestedScenario: 'monsoon_disruption',
              urgencyNote: 'Monsoon road alert active',
              extractedMedicineHint: null,
              source: 'deterministic_fallback',
            }),
            { status: 200 },
          ),
        );
      }
      if (href.includes('/api/redistribution/decisions')) {
        return Promise.resolve(new Response(JSON.stringify({ decision: {} }), { status: 201 }));
      }
      return Promise.resolve(new Response(JSON.stringify(mockPlan), { status: 200 }));
    });
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: vi.fn(() => 'blob:mock'),
      revokeObjectURL: vi.fn(),
    });

    const user = userEvent.setup();
    render(<SupplyWorkbench locale="en" verdictHeadingRef={{ current: null }} />);

    await waitFor(() => {
      expect(screen.getByText('Gemini 2.5 Grounded Brief')).toBeVisible();
    });

    // Validation error summary on short ward note
    await user.click(screen.getByRole('button', { name: 'Apply Alert Context' }));
    expect(screen.getByRole('alert')).toHaveTextContent('at least 5 characters');

    // Apply sample ward alert
    await user.click(screen.getByRole('button', { name: 'Try dengue flood alert' }));
    await user.click(screen.getByRole('button', { name: 'Apply Alert Context' }));
    await waitFor(() => {
      expect(screen.getByText('Monsoon road alert active')).toBeVisible();
    });

    // Switch role, scenario, and preset
    await user.click(screen.getByRole('radio', { name: 'Regional Coordinator' }));
    await user.click(screen.getByRole('radio', { name: 'Outbreak Surge (+40%)' }));
    await user.click(screen.getByRole('button', { name: /Rural Dengue Surge/i }));

    // Approve and dispatch transfer + export manifest
    await user.click(screen.getByRole('button', { name: 'Approve Transfer' }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Mark Dispatched' })).toBeVisible();
    });
    await user.click(screen.getByRole('button', { name: 'Mark Dispatched' }));
    await user.click(screen.getByRole('button', { name: 'Export Manifest' }));

    // Edit unit input
    const unitInput = screen.getByLabelText('Units for Facility A Medicine X');
    fireEvent.change(unitInput, { target: { value: '42' } });
    expect(fetchMock).toHaveBeenCalled();
  });
});

describe('SupplyWorkbench edge and Hindi states', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders Hindi labels, healthy empty-transfer state, and error recovery states', async () => {
    const healthyEmptyPlan = {
      ...mockPlan,
      locale: 'hi',
      summaryMetrics: {
        ...mockPlan.summaryMetrics,
        criticalStockouts: 0,
        atRiskExpiryUnits: 0,
        totalTransfersProposed: 0,
        totalUnitsRedistributed: 0,
      },
      transfers: [],
      narrative: {
        ...mockPlan.narrative,
        source: 'deterministic_fallback',
      },
    };

    const fetchMock = vi.fn((url: FetchTarget) => {
      const href = resolveHref(url);
      if (href.includes('/api/intelligence/triage')) {
        return Promise.resolve(new Response('triage error', { status: 500 }));
      }
      return Promise.resolve(new Response(JSON.stringify(healthyEmptyPlan), { status: 200 }));
    });
    vi.stubGlobal('fetch', fetchMock);

    const user = userEvent.setup();
    render(<SupplyWorkbench locale="hi" verdictHeadingRef={{ current: null }} />);

    await waitFor(() => {
      expect(screen.getByText('नियम-आधारित इंजन सारांश')).toBeVisible();
    });
    expect(screen.getByText(/No eligible inter-facility transfers/i)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'डेंगू अलर्ट उदाहरण भरें' }));
    await user.click(screen.getByRole('button', { name: 'परिस्थिति लागू करें' }));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeVisible();
    });

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue('string failure'));
    await user.click(screen.getByRole('radio', { name: 'क्षेत्रीय समन्वयक' }));
    await waitFor(() => {
      expect(screen.getAllByText('Unable to compute supply plan.')).toHaveLength(1);
    });

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('bad', { status: 500 })));
    await expect(
      saveTransferDecision({
        id: 't1',
        medicineName: 'Med X',
        fromFacility: 'B',
        toFacility: 'A',
        units: 10,
        status: 'approved',
      }),
    ).rejects.toThrow('Could not save transfer authorization.');

    const { container } = render(<NetworkGraphSvg transfers={[]} />);
    expect(container.firstChild).toBeNull();
  });
});
