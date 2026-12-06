/**
 * Port interfaces decoupling MediLoom domain services from external AI, clock, and storage adapters.
 * Enables Liskov-substitutable live, fixture, fallback, and cached implementations.
 * Collaborators: services/ai/*, services/repository/*, features/*
 * Governs: CODE_QUALITY.md › Dependency Inversion, docs/DECISIONS.md › ADR-003
 */

/** AI narrative brief returned after schema validation. */
export interface DecisionNarrative {
  readonly summary: string;
  readonly rootCause: string;
  readonly prioritizedAction: string;
  readonly source: 'gemini' | 'deterministic_fallback';
}

/** Input passed to an intelligence narrative provider after engine computation. */
export interface NarrativeInput {
  readonly locale: 'en' | 'hi';
  readonly role: string;
  readonly scenario: string;
  readonly wardNote?: string;
  readonly factsSummary: string;
}

/** Port for generating grounded supply-chain explanations from engine facts. */
export interface AiInsightPort {
  readonly name: string;
  generate(input: NarrativeInput): Promise<DecisionNarrative>;
}

/** Structured context extracted from an unstructured ward or pharmacy alert. */
export interface TriageAssessment {
  readonly suggestedRole: 'hospital_pharmacist' | 'rural_phc_officer' | 'regional_coordinator';
  readonly suggestedScenario:
    'normal' | 'outbreak_surge' | 'monsoon_disruption' | 'budget_constrained';
  readonly urgencyNote: string;
  readonly extractedMedicineHint: string | null;
  readonly source: 'gemini' | 'deterministic_fallback';
}

/** Port for parsing free-text ward alerts into structured operational context. */
export interface WardTriagePort {
  readonly name: string;
  triage(note: string, locale: 'en' | 'hi'): Promise<TriageAssessment>;
}

/** Stored transfer authorization record. */
export interface TransferDecisionRecord {
  readonly id: string;
  readonly medicineName: string;
  readonly fromFacility: string;
  readonly toFacility: string;
  readonly units: number;
  readonly status: 'proposed' | 'approved' | 'dispatched';
  readonly updatedAt: string;
}

/** Repository port for storing and reading redistribution decisions. */
export interface TransferRepository {
  list(): Promise<readonly TransferDecisionRecord[]>;
  save(record: TransferDecisionRecord): Promise<TransferDecisionRecord>;
}

/** Clock abstraction for deterministic testing of timestamps and expiries. */
export interface ClockPort {
  now(): Date;
}
