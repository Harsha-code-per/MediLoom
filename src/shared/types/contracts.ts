/**
 * Shared Zod contracts serving as the single source of truth across server, client, and AI layers.
 * Enables jitless Zod v4 mode globally so schema validation never uses eval under strict CSP.
 * Collaborators: features/*, services/ai/*, client/lib/api-client.ts
 * Governs: CODE_QUALITY.md › Single Source of Truth, SECURITY.md › Boundary Validation
 */
import { z } from 'zod';

z.config({ jitless: true });

/** Supported operational personas that alter planning thresholds and action priority. */
export const userRoleSchema = z.enum([
  'hospital_pharmacist',
  'rural_phc_officer',
  'regional_coordinator',
]);

/** Operational stress scenario applied on top of baseline facility consumption. */
export const scenarioModeSchema = z.enum([
  'normal',
  'outbreak_surge',
  'monsoon_disruption',
  'budget_constrained',
]);

/** Supported UI and AI explanation languages. */
export const localeSchema = z.enum(['en', 'hi']);

/** Facility stock record for a single medicine at a single healthcare site. */
export const facilityStockSchema = z.object({
  facilityId: z.string().trim().min(1).max(64),
  facilityName: z.string().trim().min(1).max(120),
  facilityType: z.enum(['tertiary_hospital', 'district_hub', 'rural_phc']),
  medicineId: z.string().trim().min(1).max(64),
  medicineName: z.string().trim().min(1).max(120),
  currentUnits: z.number().min(0).max(1_000_000),
  dailyConsumption: z.number().min(0.1).max(100_000),
  daysToExpiry: z.number().int().min(1).max(1825),
  supplierLeadTimeDays: z.number().int().min(1).max(90),
  unitCostInr: z.number().min(1).max(100_000).default(25),
  coldChainRequired: z.boolean().default(false),
});

/** Context-driven supply planning request payload. */
export const supplyPlanRequestSchema = z.object({
  role: userRoleSchema,
  scenario: scenarioModeSchema,
  locale: localeSchema.default('en'),
  wardNote: z.string().trim().max(500).optional(),
  records: z.array(facilityStockSchema).min(1).max(60),
});

/** Health probe response shape returned by GET /api/health. */
export const healthResponseSchema = z.object({
  status: z.literal('ok'),
  service: z.literal('mediloom'),
  aiConfigured: z.boolean(),
  persistence: z.enum(['memory', 'file']),
  timestamp: z.string(),
});

/** Operational role type derived from Zod schema. */
export type UserRole = z.infer<typeof userRoleSchema>;
/** Operational scenario mode type derived from Zod schema. */
export type ScenarioMode = z.infer<typeof scenarioModeSchema>;
/** Supported UI language code. */
export type Locale = z.infer<typeof localeSchema>;
/** Validated inventory record for one facility and medicine. */
export type FacilityStock = z.infer<typeof facilityStockSchema>;
/** Validated supply planning request input. */
export type SupplyPlanRequest = z.infer<typeof supplyPlanRequestSchema>;
/** Health endpoint payload type. */
export type HealthResponse = z.infer<typeof healthResponseSchema>;

/** Canonical English display names shared by server AI fallbacks and client labels. */
export const ROLE_DISPLAY_NAMES: Readonly<Record<UserRole, string>> = {
  hospital_pharmacist: 'Hospital Pharmacy Lead',
  rural_phc_officer: 'Rural PHC Officer',
  regional_coordinator: 'Regional Coordinator',
};

/** Canonical English scenario display names shared by server AI fallbacks and client labels. */
export const SCENARIO_DISPLAY_NAMES: Readonly<Record<ScenarioMode, string>> = {
  normal: 'Normal Operations',
  outbreak_surge: 'Outbreak Surge (+40%)',
  monsoon_disruption: 'Monsoon Disruption (2x Lead)',
  budget_constrained: 'Budget-Constrained',
};
