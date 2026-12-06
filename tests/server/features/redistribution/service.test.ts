import { describe, expect, it } from 'vitest';
import { createApp } from '../../../../src/server/app.js';
import { HTTP_STATUS } from '../../../../src/server/config/http.js';
import { proposeRedistributions } from '../../../../src/server/features/redistribution/service.js';
import { createLogger } from '../../../../src/server/lib/logger.js';
import { InMemoryTransferRepository } from '../../../../src/server/services/repository/memory-repo.js';
import type { SupplyPlanRequest } from '../../../../src/shared/types/contracts.js';

const briefBenchmark: SupplyPlanRequest = {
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
      daysToExpiry: 20,
      supplierLeadTimeDays: 5,
      unitCostInr: 40,
      coldChainRequired: false,
    },
    {
      facilityId: 'fac-c',
      facilityName: 'Facility C',
      facilityType: 'rural_phc',
      medicineId: 'med-x',
      medicineName: 'Medicine X',
      currentUnits: 20,
      dailyConsumption: 1.5,
      daysToExpiry: 100,
      supplierLeadTimeDays: 7,
      unitCostInr: 40,
      coldChainRequired: false,
    },
  ],
};

describe('smart resource redistribution engine', () => {
  it('matches Facility B surplus to Facility A deficit while preserving donor reserve and preventing expiry', () => {
    const proposals = proposeRedistributions(briefBenchmark);
    expect(proposals.length).toBeGreaterThanOrEqual(1);
    const toFacA = proposals.find((p) => p.toFacilityName === 'Facility A');
    expect(toFacA?.fromFacilityName).toBe('Facility B');
    expect(toFacA?.transferUnits).toBeGreaterThan(0);
    expect(toFacA?.donorDaysAfterTransfer).toBeGreaterThanOrEqual(7);
    expect(toFacA?.preventsExpiryUnits).toBeGreaterThan(0);
  });

  it('blocks cold-chain redistribution when monsoon transit exceeds safe window', () => {
    const monsoonColdChain: SupplyPlanRequest = {
      role: 'rural_phc_officer',
      scenario: 'monsoon_disruption',
      locale: 'en',
      records: [
        {
          facilityId: 'fac-a',
          facilityName: 'Rural PHC A',
          facilityType: 'rural_phc',
          medicineId: 'vax',
          medicineName: 'Thermolabile Vaccine',
          currentUnits: 4,
          dailyConsumption: 2,
          daysToExpiry: 60,
          supplierLeadTimeDays: 6,
          unitCostInr: 200,
          coldChainRequired: true,
        },
        {
          facilityId: 'fac-b',
          facilityName: 'Hub B',
          facilityType: 'district_hub',
          medicineId: 'vax',
          medicineName: 'Thermolabile Vaccine',
          currentUnits: 200,
          dailyConsumption: 2,
          daysToExpiry: 45,
          supplierLeadTimeDays: 5,
          unitCostInr: 200,
          coldChainRequired: true,
        },
      ],
    };
    const proposals = proposeRedistributions(monsoonColdChain);
    expect(proposals).toEqual([]);
  });
});

describe('redistribution HTTP routes', () => {
  it('exposes propose and authorization decision routes over HTTP', async () => {
    const repo = new InMemoryTransferRepository();
    const app = createApp({
      logger: createLogger('error'),
      allowedOrigins: '',
      transferRepository: repo,
      health: {
        aiConfigured: false,
        persistence: 'memory',
        clock: { now: () => new Date('2026-12-06T04:00:00.000Z') },
      },
    });

    const proposeRes = await app.request('/api/redistribution/propose', {
      method: 'POST',
      headers: { host: 'localhost:8080', 'content-type': 'application/json' },
      body: JSON.stringify(briefBenchmark),
    });
    expect(proposeRes.status).toBe(HTTP_STATUS.OK);

    const saveRes = await app.request('/api/redistribution/decisions', {
      method: 'POST',
      headers: { host: 'localhost:8080', 'content-type': 'application/json' },
      body: JSON.stringify({
        id: 'med-x-fac-b-to-fac-a',
        medicineName: 'Medicine X',
        fromFacility: 'Facility B',
        toFacility: 'Facility A',
        units: 13,
        status: 'approved',
      }),
    });
    expect(saveRes.status).toBe(HTTP_STATUS.CREATED);

    const listRes = await app.request('/api/redistribution/decisions', {
      headers: { host: 'localhost:8080' },
    });
    expect(listRes.status).toBe(HTTP_STATUS.OK);
    const listJson = (await listRes.json()) as { decisions: { status: string }[] };
    expect(listJson.decisions[0]?.status).toBe('approved');
  });
});
