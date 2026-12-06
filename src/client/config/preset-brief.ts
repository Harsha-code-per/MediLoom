/**
 * Benchmark dataset matching the challenge's Facility A / B / C medicine inventory table.
 * Isolated in config/ to keep scenario modules well below line-length limits.
 * Collaborators: src/client/config/scenarios.ts
 * Governs: PROBLEM_ALIGNMENT.md › Realistic Benchmark Example
 */
import type { StockTuple } from './scenarios.js';

/** Raw stock tuples for the 3-facility, 3-medicine challenge benchmark. */
export const BRIEF_BENCHMARK_RECORDS: readonly StockTuple[] = [
  [
    'fac-a',
    'Facility A (District Hospital)',
    'tertiary_hospital',
    'med-x',
    'Medicine X',
    5,
    1.25,
    90,
    6,
    45,
  ],
  ['fac-b', 'Facility B (Regional Hub)', 'district_hub', 'med-x', 'Medicine X', 100, 2, 22, 5, 45],
  ['fac-c', 'Facility C (Rural PHC)', 'rural_phc', 'med-x', 'Medicine X', 20, 1.5, 110, 7, 45],
  [
    'fac-a',
    'Facility A (District Hospital)',
    'tertiary_hospital',
    'med-y',
    'Medicine Y',
    80,
    3,
    24,
    4,
    30,
  ],
  ['fac-b', 'Facility B (Regional Hub)', 'district_hub', 'med-y', 'Medicine Y', 10, 2.5, 95, 6, 30],
  ['fac-c', 'Facility C (Rural PHC)', 'rural_phc', 'med-z', 'Medicine Z', 120, 2, 28, 5, 60],
  [
    'fac-a',
    'Facility A (District Hospital)',
    'tertiary_hospital',
    'med-z',
    'Medicine Z',
    20,
    4,
    140,
    7,
    60,
  ],
];
