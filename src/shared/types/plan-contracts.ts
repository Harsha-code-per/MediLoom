/**
 * Output Zod contracts for stockout, expiry, redistribution, procurement, and AI intelligence.
 * Keeps shared schemas modular (< 200 lines per file) while preserving a single source of truth.
 * Collaborators: src/shared/types/contracts.ts, src/server/features/*
 * Governs: CODE_QUALITY.md › Single Source of Truth, docs/DECISIONS.md › ADR-002
 */
import { z } from 'zod';
import { localeSchema, scenarioModeSchema, userRoleSchema } from './contracts.js';

z.config({ jitless: true });

/** Urgency severity levels shared across stockout, expiry, and procurement outputs. */
export const riskSeveritySchema = z.enum(['critical', 'warning', 'healthy']);

/** Predicted stockout runway and triggered risk factors for one facility-medicine pair. */
export const stockoutForecastSchema = z.object({
  facilityId: z.string(),
  facilityName: z.string(),
  facilityType: z.enum(['tertiary_hospital', 'district_hub', 'rural_phc']),
  medicineId: z.string(),
  medicineName: z.string(),
  currentUnits: z.number(),
  adjustedDailyBurn: z.number(),
  daysOfCover: z.number(),
  projectedStockoutDay: z.number().nullable(),
  severity: riskSeveritySchema,
  triggeredRules: z.array(z.string()),
  runwaySeries: z.array(z.number()),
});

/** Expiry risk assessment and recommended FEFO action for one inventory lot. */
export const expiryRiskSchema = z.object({
  facilityId: z.string(),
  facilityName: z.string(),
  medicineId: z.string(),
  medicineName: z.string(),
  currentUnits: z.number(),
  daysToExpiry: z.number().int(),
  projectedConsumableUnits: z.number(),
  atRiskExpiryUnits: z.number(),
  atRiskValueInr: z.number(),
  severity: riskSeveritySchema,
  recommendedAction: z.string(),
  triggeredRules: z.array(z.string()),
});

/** Constrained inter-facility transfer proposal linking a donor and recipient site. */
export const redistributionProposalSchema = z.object({
  id: z.string(),
  medicineId: z.string(),
  medicineName: z.string(),
  fromFacilityId: z.string(),
  fromFacilityName: z.string(),
  toFacilityId: z.string(),
  toFacilityName: z.string(),
  transferUnits: z.number().int().positive(),
  donorDaysAfterTransfer: z.number(),
  recipientDaysAfterTransfer: z.number(),
  estimatedTransitDays: z.number(),
  preventsExpiryUnits: z.number(),
  coldChainCompliant: z.boolean(),
  rationale: z.string(),
  status: z.enum(['proposed', 'approved', 'dispatched']),
});

/** Procurement order recommendation accounting for lead times and inbound transfers. */
export const procurementOrderSchema = z.object({
  facilityId: z.string(),
  facilityName: z.string(),
  medicineId: z.string(),
  medicineName: z.string(),
  effectiveLeadTimeDays: z.number().int(),
  reorderPointUnits: z.number(),
  netAvailableWithInbound: z.number(),
  recommendedOrderUnits: z.number().int(),
  estimatedCostInr: z.number(),
  urgency: riskSeveritySchema,
  reason: z.string(),
});

/** Grounded AI or deterministic fallback narrative summary. */
export const decisionNarrativeSchema = z.object({
  summary: z.string().min(1),
  rootCause: z.string().min(1),
  prioritizedAction: z.string().min(1),
  source: z.enum(['gemini', 'deterministic_fallback']),
});

/** Full supply intelligence plan returned by POST /api/intelligence/plan. */
export const supplyPlanResponseSchema = z.object({
  role: userRoleSchema,
  scenario: scenarioModeSchema,
  locale: localeSchema,
  summaryMetrics: z.object({
    totalRecords: z.number().int(),
    criticalStockouts: z.number().int(),
    atRiskExpiryUnits: z.number(),
    totalTransfersProposed: z.number().int(),
    totalUnitsRedistributed: z.number(),
    totalProcurementCostInr: z.number(),
  }),
  stockouts: z.array(stockoutForecastSchema),
  expiries: z.array(expiryRiskSchema),
  transfers: z.array(redistributionProposalSchema),
  procurement: z.array(procurementOrderSchema),
  narrative: decisionNarrativeSchema,
});

/** Natural-language ward alert triage request payload. */
export const wardTriageRequestSchema = z.object({
  note: z.string().trim().min(5).max(500),
  locale: localeSchema.default('en'),
});

/** Structured context extracted from a free-text ward or pharmacy alert. */
export const wardTriageResponseSchema = z.object({
  suggestedRole: userRoleSchema,
  suggestedScenario: scenarioModeSchema,
  urgencyNote: z.string(),
  extractedMedicineHint: z.string().nullable(),
  source: z.enum(['gemini', 'deterministic_fallback']),
});

/** Transfer status transition request payload. */
export const transferActionSchema = z.object({
  id: z.string().trim().min(1).max(80),
  medicineName: z.string().trim().min(1).max(120),
  fromFacility: z.string().trim().min(1).max(120),
  toFacility: z.string().trim().min(1).max(120),
  units: z.number().int().positive().max(1_000_000),
  status: z.enum(['proposed', 'approved', 'dispatched']),
});

/** Persisted transfer decision ledger entry validated on disk reads. */
export const transferDecisionRecordSchema = transferActionSchema.extend({
  updatedAt: z.string().min(1),
});

export type RiskSeverity = z.infer<typeof riskSeveritySchema>;
export type StockoutForecast = z.infer<typeof stockoutForecastSchema>;
export type ExpiryRisk = z.infer<typeof expiryRiskSchema>;
export type RedistributionProposal = z.infer<typeof redistributionProposalSchema>;
export type ProcurementOrder = z.infer<typeof procurementOrderSchema>;
export type SupplyPlanResponse = z.infer<typeof supplyPlanResponseSchema>;
export type WardTriageRequest = z.infer<typeof wardTriageRequestSchema>;
export type WardTriageResponse = z.infer<typeof wardTriageResponseSchema>;
export type TransferActionInput = z.infer<typeof transferActionSchema>;
