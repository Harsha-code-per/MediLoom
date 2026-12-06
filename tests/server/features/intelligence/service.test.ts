import { describe, expect, it } from 'vitest';
import { createApp } from '../../../../src/server/app.js';
import { HTTP_STATUS } from '../../../../src/server/config/http.js';
import { generateSupplyPlan } from '../../../../src/server/features/intelligence/service.js';
import { createLogger } from '../../../../src/server/lib/logger.js';
import { CachedFallbackInsightProvider } from '../../../../src/server/services/ai/cached-provider.js';
import { DeterministicInsightProvider } from '../../../../src/server/services/ai/fallback-provider.js';
import { WardTriageService } from '../../../../src/server/services/ai/triage-provider.js';
import type { SupplyPlanRequest } from '../../../../src/shared/types/contracts.js';

const logger = createLogger('error');

const fullRequest: SupplyPlanRequest = {
  role: 'hospital_pharmacist',
  scenario: 'normal',
  locale: 'en',
  wardNote: 'Priority ICU demand for Medicine X',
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
      daysToExpiry: 20,
      supplierLeadTimeDays: 5,
      unitCostInr: 40,
      coldChainRequired: false,
    },
    {
      facilityId: 'fac-c',
      facilityName: 'Facility C',
      facilityType: 'rural_phc',
      medicineId: 'med-y',
      medicineName: 'Medicine Y',
      currentUnits: 15,
      dailyConsumption: 1,
      daysToExpiry: 120,
      supplierLeadTimeDays: 7,
      unitCostInr: 30,
      coldChainRequired: false,
    },
  ],
};

describe('intelligence facade and HTTP endpoints', () => {
  it('orchestrates all four deterministic engines and grounded narrative', async () => {
    const insightPort = new CachedFallbackInsightProvider(
      null,
      new DeterministicInsightProvider(),
      logger,
    );
    const plan = await generateSupplyPlan(fullRequest, insightPort);
    expect(plan.summaryMetrics.criticalStockouts).toBe(1);
    expect(plan.summaryMetrics.totalTransfersProposed).toBeGreaterThanOrEqual(1);
    expect(plan.narrative.source).toBe('deterministic_fallback');
    expect(plan.narrative.summary).toContain('Facility A Medicine X');

    const healthyPlan = await generateSupplyPlan(
      {
        role: 'hospital_pharmacist',
        scenario: 'normal',
        locale: 'en',
        records: [
          {
            facilityId: 'fac-ok',
            facilityName: 'Healthy Hub',
            facilityType: 'district_hub',
            medicineId: 'med-ok',
            medicineName: 'Oral Rehydration Salts',
            currentUnits: 200,
            dailyConsumption: 2,
            daysToExpiry: 180,
            supplierLeadTimeDays: 4,
            unitCostInr: 15,
            coldChainRequired: false,
          },
        ],
      },
      insightPort,
    );
    expect(healthyPlan.summaryMetrics.totalTransfersProposed).toBe(0);
    expect(healthyPlan.narrative.summary).toContain('No transfers needed');
  });

  it('serves POST /api/intelligence/plan and POST /api/intelligence/triage', async () => {
    const insightPort = new CachedFallbackInsightProvider(
      null,
      new DeterministicInsightProvider(),
      logger,
    );
    const triagePort = new WardTriageService(null, logger);
    const app = createApp({
      logger,
      allowedOrigins: '',
      intelligence: { insightPort, triagePort },
      health: {
        aiConfigured: false,
        persistence: 'memory',
        clock: { now: () => new Date() },
      },
    });

    const planRes = await app.request('/api/intelligence/plan', {
      method: 'POST',
      headers: { host: 'localhost:8080', 'content-type': 'application/json' },
      body: JSON.stringify(fullRequest),
    });
    expect(planRes.status).toBe(HTTP_STATUS.OK);

    const triageRes = await app.request('/api/intelligence/triage', {
      method: 'POST',
      headers: { host: 'localhost:8080', 'content-type': 'application/json' },
      body: JSON.stringify({ note: 'Flood blocked bridge near rural PHC', locale: 'en' }),
    });
    expect(triageRes.status).toBe(HTTP_STATUS.OK);
    const triageJson = (await triageRes.json()) as { suggestedScenario: string };
    expect(triageJson.suggestedScenario).toBe('monsoon_disruption');
  });
});
