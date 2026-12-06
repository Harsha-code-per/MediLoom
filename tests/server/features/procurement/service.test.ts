import { describe, expect, it } from 'vitest';
import { createApp } from '../../../../src/server/app.js';
import { HTTP_STATUS } from '../../../../src/server/config/http.js';
import { planProcurement } from '../../../../src/server/features/procurement/service.js';
import { proposeRedistributions } from '../../../../src/server/features/redistribution/service.js';
import { createLogger } from '../../../../src/server/lib/logger.js';
import type { SupplyPlanRequest } from '../../../../src/shared/types/contracts.js';

const procurementRequest: SupplyPlanRequest = {
  role: 'hospital_pharmacist',
  scenario: 'normal',
  locale: 'en',
  records: [
    {
      facilityId: 'fac-a',
      facilityName: 'Facility A',
      facilityType: 'tertiary_hospital',
      medicineId: 'med-x',
      medicineName: 'Medicine X',
      currentUnits: 5,
      dailyConsumption: 2,
      daysToExpiry: 90,
      supplierLeadTimeDays: 6,
      unitCostInr: 40,
      coldChainRequired: false,
    },
    {
      facilityId: 'fac-b',
      facilityName: 'Facility B',
      facilityType: 'district_hub',
      medicineId: 'med-x',
      medicineName: 'Medicine X',
      currentUnits: 200,
      dailyConsumption: 2,
      daysToExpiry: 120,
      supplierLeadTimeDays: 4,
      unitCostInr: 40,
      coldChainRequired: false,
    },
  ],
};

describe('intelligent procurement planning', () => {
  it('subtracts inbound transfers and assigns warning urgency near reorder point', () => {
    const transfers = proposeRedistributions(procurementRequest);
    const orders = planProcurement(procurementRequest, transfers);
    const facAOrder = orders.find((o) => o.facilityName === 'Facility A');
    const facBOrder = orders.find((o) => o.facilityName === 'Facility B');

    expect(facAOrder?.netAvailableWithInbound).toBeGreaterThan(5);
    expect(facBOrder?.recommendedOrderUnits).toBe(0);
    expect(facBOrder?.urgency).toBe('healthy');

    const warningOrders = planProcurement(
      {
        ...procurementRequest,
        records: [
          {
            facilityId: 'fac-w',
            facilityName: 'Facility W',
            facilityType: 'district_hub',
            medicineId: 'med-w',
            medicineName: 'Medicine W',
            currentUnits: 20,
            dailyConsumption: 2,
            daysToExpiry: 90,
            supplierLeadTimeDays: 5,
            unitCostInr: 40,
            coldChainRequired: false,
          },
        ],
      },
      [],
    );
    expect(warningOrders[0]?.urgency).toBe('warning');
    expect(warningOrders[0]?.recommendedOrderUnits).toBeGreaterThan(0);
  });

  it('assigns critical urgency and computes estimated INR cost below half reorder point', () => {
    const criticalOrders = planProcurement(
      {
        ...procurementRequest,
        records: [
          {
            facilityId: 'fac-crit',
            facilityName: 'Facility Crit',
            facilityType: 'rural_phc',
            medicineId: 'med-c',
            medicineName: 'Medicine C',
            currentUnits: 2,
            dailyConsumption: 3,
            daysToExpiry: 90,
            supplierLeadTimeDays: 6,
            unitCostInr: 50,
            coldChainRequired: false,
          },
        ],
      },
      [],
    );
    const first = criticalOrders[0];
    expect(first?.urgency).toBe('critical');
    expect(first?.estimatedCostInr).toBe((first?.recommendedOrderUnits ?? 0) * 50);
  });

  it('serves procurement recommendations via POST /api/procurement/plan', async () => {
    const app = createApp({
      logger: createLogger('error'),
      allowedOrigins: '',
      health: {
        aiConfigured: false,
        persistence: 'memory',
        clock: { now: () => new Date() },
      },
    });
    const res = await app.request('/api/procurement/plan', {
      method: 'POST',
      headers: { host: 'localhost:8080', 'content-type': 'application/json' },
      body: JSON.stringify(procurementRequest),
    });
    expect(res.status).toBe(HTTP_STATUS.OK);
    const json = (await res.json()) as { procurement: { medicineName: string }[] };
    expect(json.procurement).toHaveLength(2);
  });
});
