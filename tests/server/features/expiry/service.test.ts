import { describe, expect, it } from 'vitest';
import { createApp } from '../../../../src/server/app.js';
import { HTTP_STATUS } from '../../../../src/server/config/http.js';
import { analyzeExpiryRisk } from '../../../../src/server/features/expiry/service.js';
import { createLogger } from '../../../../src/server/lib/logger.js';
import type { SupplyPlanRequest } from '../../../../src/shared/types/contracts.js';

const expiryRequest: SupplyPlanRequest = {
  role: 'regional_coordinator',
  scenario: 'normal',
  locale: 'en',
  records: [
    {
      facilityId: 'fac-b',
      facilityName: 'Facility B',
      facilityType: 'district_hub',
      medicineId: 'med-x',
      medicineName: 'Medicine X',
      currentUnits: 100,
      dailyConsumption: 2,
      daysToExpiry: 12,
      supplierLeadTimeDays: 5,
      unitCostInr: 50,
      coldChainRequired: false,
    },
    {
      facilityId: 'fac-a',
      facilityName: 'Facility A',
      facilityType: 'tertiary_hospital',
      medicineId: 'med-y',
      medicineName: 'Medicine Y',
      currentUnits: 10,
      dailyConsumption: 2,
      daysToExpiry: 120,
      supplierLeadTimeDays: 5,
      unitCostInr: 50,
      coldChainRequired: false,
    },
  ],
};

describe('FEFO medicine expiry intelligence', () => {
  it('computes at-risk expiry units, INR exposure, and FEFO actions', () => {
    const risks = analyzeExpiryRisk(expiryRequest);
    expect(risks[0]?.facilityName).toBe('Facility B');
    expect(risks[0]?.atRiskExpiryUnits).toBeGreaterThan(70);
    expect(risks[0]?.severity).toBe('critical');
    expect(risks[0]?.triggeredRules).toContain('Imminent expiry within 14 days');
    expect(risks[1]?.severity).toBe('healthy');
    expect(risks[1]?.recommendedAction).toContain('consumes safely');
  });

  it('flags warning severity when batch is in 45-day watch window without immediate wastage', () => {
    const watch = analyzeExpiryRisk({
      ...expiryRequest,
      records: [
        {
          facilityId: 'fac-c',
          facilityName: 'Facility C',
          facilityType: 'rural_phc',
          medicineId: 'med-z',
          medicineName: 'Medicine Z',
          currentUnits: 20,
          dailyConsumption: 1,
          daysToExpiry: 30,
          supplierLeadTimeDays: 4,
          unitCostInr: 20,
          coldChainRequired: false,
        },
      ],
    });
    expect(watch[0]?.severity).toBe('warning');
    expect(watch[0]?.triggeredRules).toContain('Approaching expiry watch window');
  });

  it('serves expiry assessments via POST /api/expiry/analyze', async () => {
    const app = createApp({
      logger: createLogger('error'),
      allowedOrigins: '',
      health: {
        aiConfigured: false,
        persistence: 'memory',
        clock: { now: () => new Date() },
      },
    });
    const res = await app.request('/api/expiry/analyze', {
      method: 'POST',
      headers: { host: 'localhost:8080', 'content-type': 'application/json' },
      body: JSON.stringify(expiryRequest),
    });
    expect(res.status).toBe(HTTP_STATUS.OK);
    const json = (await res.json()) as { expiries: { facilityName: string }[] };
    expect(json.expiries[0]?.facilityName).toBe('Facility B');
  });
});
