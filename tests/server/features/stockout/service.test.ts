import { describe, expect, it } from 'vitest';
import { createApp } from '../../../../src/server/app.js';
import { HTTP_STATUS } from '../../../../src/server/config/http.js';
import { analyzeStockouts } from '../../../../src/server/features/stockout/service.js';
import { createLogger } from '../../../../src/server/lib/logger.js';
import type { SupplyPlanRequest } from '../../../../src/shared/types/contracts.js';

const baseRequest: SupplyPlanRequest = {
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
      dailyConsumption: 1.25,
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
      currentUnits: 100,
      dailyConsumption: 2,
      daysToExpiry: 25,
      supplierLeadTimeDays: 5,
      unitCostInr: 40,
      coldChainRequired: true,
    },
  ],
};

describe('predictive stockout intelligence', () => {
  it('flags Facility A as critical 4-day stockout and sorts highest urgency first', () => {
    const forecasts = analyzeStockouts(baseRequest);
    expect(forecasts[0]?.facilityName).toBe('Facility A');
    expect(forecasts[0]?.daysOfCover).toBe(4);
    expect(forecasts[0]?.severity).toBe('critical');
    expect(forecasts[0]?.triggeredRules).toContain('Critical runway below 5 days');
    expect(forecasts[0]?.runwaySeries).toHaveLength(15);
    expect(forecasts[1]?.severity).toBe('healthy');
  });

  it('changes runway and triggers surge/cold-chain strategies when context shifts', () => {
    const surgeForecast = analyzeStockouts({
      ...baseRequest,
      role: 'rural_phc_officer',
      scenario: 'outbreak_surge',
      records: [
        {
          facilityId: 'fac-c',
          facilityName: 'Rural PHC C',
          facilityType: 'rural_phc',
          medicineId: 'insulin',
          medicineName: 'Insulin Glargine',
          currentUnits: 24,
          dailyConsumption: 2,
          daysToExpiry: 60,
          supplierLeadTimeDays: 8,
          unitCostInr: 180,
          coldChainRequired: true,
        },
      ],
    });

    expect(surgeForecast[0]?.adjustedDailyBurn).toBeCloseTo(3.08, 2);
    expect(surgeForecast[0]?.severity).toBe('warning');
    expect(surgeForecast[0]?.triggeredRules).toContain('Demand surge accelerates depletion');
    expect(surgeForecast[0]?.triggeredRules).toContain('Cold-chain buffer below emergency margin');
  });

  it('serves validated forecasts via POST /api/stockout/analyze', async () => {
    const app = createApp({
      logger: createLogger('error'),
      allowedOrigins: '',
      health: {
        aiConfigured: false,
        persistence: 'memory',
        clock: { now: () => new Date() },
      },
    });
    const res = await app.request('/api/stockout/analyze', {
      method: 'POST',
      headers: { host: 'localhost:8080', 'content-type': 'application/json' },
      body: JSON.stringify(baseRequest),
    });
    expect(res.status).toBe(HTTP_STATUS.OK);
    const json = (await res.json()) as { stockouts: { facilityName: string }[] };
    expect(json.stockouts[0]?.facilityName).toBe('Facility A');
  });
});
