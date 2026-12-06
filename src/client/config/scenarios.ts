/**
 * Built-in clinical supply-chain benchmark preset types and regional stress scenarios.
 * Keeps data definitions concise and well within module length thresholds.
 * Collaborators: src/client/config/preset-brief.ts, src/client/hooks/use-supply-plan.ts
 * Governs: PROBLEM_ALIGNMENT.md › Realistic Benchmark Scenarios
 */
import type { FacilityStock, ScenarioMode, UserRole } from '../../shared/types/contracts.js';
import { BRIEF_BENCHMARK_RECORDS } from './preset-brief.js';

/** Preset scenario definition loaded into the MediLoom workbench with one tap. */
export interface SupplyScenarioPreset {
  readonly id: string;
  readonly labelEn: string;
  readonly labelHi: string;
  readonly summaryEn: string;
  readonly summaryHi: string;
  readonly defaultRole: UserRole;
  readonly defaultScenario: ScenarioMode;
  readonly records: readonly FacilityStock[];
}

/** Tuple representation used to build typed FacilityStock benchmark records. */
export type StockTuple = readonly [
  facilityId: string,
  facilityName: string,
  facilityType: FacilityStock['facilityType'],
  medicineId: string,
  medicineName: string,
  currentUnits: number,
  dailyConsumption: number,
  daysToExpiry: number,
  supplierLeadTimeDays: number,
  unitCostInr: number,
  coldChainRequired?: boolean,
];

/** Convert a compact benchmark tuple into a typed FacilityStock record. */
export function toStockRecord(tuple: StockTuple): FacilityStock {
  return {
    facilityId: tuple[0],
    facilityName: tuple[1],
    facilityType: tuple[2],
    medicineId: tuple[3],
    medicineName: tuple[4],
    currentUnits: tuple[5],
    dailyConsumption: tuple[6],
    daysToExpiry: tuple[7],
    supplierLeadTimeDays: tuple[8],
    unitCostInr: tuple[9],
    coldChainRequired: tuple[10] ?? false,
  };
}

/** Three curated supply-chain presets matching real last-mile hospital workflows. */
export const SUPPLY_PRESETS: readonly SupplyScenarioPreset[] = [
  {
    id: 'brief-benchmark',
    labelEn: 'Brief Benchmark (A / B / C)',
    labelHi: 'बेंचमार्क परिदृश्य (A / B / C)',
    summaryEn: '3 facilities · Medicine X (5 / 100 / 20), Y & Z',
    summaryHi: '3 केंद्र · दवा X (5 / 100 / 20), Y और Z',
    defaultRole: 'hospital_pharmacist',
    defaultScenario: 'normal',
    records: BRIEF_BENCHMARK_RECORDS.map(toStockRecord),
  },
  {
    id: 'dengue-surge',
    labelEn: 'Rural Dengue Surge',
    labelHi: 'ग्रामीण डेंगू प्रकोप',
    summaryEn: 'IV fluids & Paracetamol under +40% outbreak load',
    summaryHi: '+40% प्रकोप भार में IV फ्लूइड और पैरासिटामोल',
    defaultRole: 'rural_phc_officer',
    defaultScenario: 'outbreak_surge',
    records: (
      [
        [
          'phc-north',
          'North Block PHC',
          'rural_phc',
          'iv-rl',
          'Ringer Lactate 500ml',
          18,
          6,
          150,
          6,
          55,
        ],
        [
          'hub-central',
          'Central District Store',
          'district_hub',
          'iv-rl',
          'Ringer Lactate 500ml',
          340,
          10,
          25,
          4,
          55,
        ],
        [
          'phc-north',
          'North Block PHC',
          'rural_phc',
          'pcm-iv',
          'Paracetamol IV 100ml',
          12,
          4,
          120,
          5,
          85,
        ],
        [
          'hosp-east',
          'East Referral Hospital',
          'tertiary_hospital',
          'pcm-iv',
          'Paracetamol IV 100ml',
          180,
          5,
          30,
          4,
          85,
        ],
      ] satisfies readonly StockTuple[]
    ).map(toStockRecord),
  },
  {
    id: 'cold-chain-insulin',
    labelEn: 'Cold-Chain Insulin Risk',
    labelHi: 'कोल्ड-चेन इंसुलिन जोखिम',
    summaryEn: 'Thermolabile vials expiring in 13 days vs PHC shortage',
    summaryHi: '13 दिनों में समाप्त होने वाले इंसुलिन बनाम PHC कमी',
    defaultRole: 'regional_coordinator',
    defaultScenario: 'normal',
    records: (
      [
        [
          'hosp-metro',
          'Metro General Pharmacy',
          'tertiary_hospital',
          'insulin-g',
          'Insulin Glargine Vial',
          160,
          4,
          13,
          5,
          320,
          true,
        ],
        [
          'hub-south',
          'South Sub-District Hub',
          'district_hub',
          'insulin-g',
          'Insulin Glargine Vial',
          10,
          3,
          90,
          6,
          320,
          true,
        ],
      ] satisfies readonly StockTuple[]
    ).map(toStockRecord),
  },
];
