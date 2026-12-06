/**
 * Ward alert triage service extracting structured role and scenario context from free text.
 * Uses Gemini structured JSON via shared invokeGeminiChain and falls back cleanly offline.
 * Collaborators: src/server/config/ai-prompts.ts, gemini-chain.ts, src/shared/types/contracts.ts
 * Governs: PROBLEM_ALIGNMENT.md › Plain-Language Intake, SECURITY.md › Prompt Injection Defence
 */
import { Type, type Schema } from '@google/genai';
import {
  ROLE_DISPLAY_NAMES,
  SCENARIO_DISPLAY_NAMES,
  type Locale,
  type ScenarioMode,
  type UserRole,
} from '../../../shared/types/contracts.js';
import { wardTriageResponseSchema } from '../../../shared/types/plan-contracts.js';
import { fenceUntrustedText, TRIAGE_SYSTEM_PROMPT } from '../../config/ai-prompts.js';
import type { Logger } from '../../lib/logger.js';
import type { TriageAssessment, WardTriagePort } from '../../types/ports.js';
import { invokeGeminiChain } from './gemini-chain.js';
import type { GeminiGenerator } from './gemini-provider.js';

const TRIAGE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    suggestedRole: {
      type: Type.STRING,
      enum: ['hospital_pharmacist', 'rural_phc_officer', 'regional_coordinator'],
    },
    suggestedScenario: {
      type: Type.STRING,
      enum: ['normal', 'outbreak_surge', 'monsoon_disruption', 'budget_constrained'],
    },
    urgencyNote: { type: Type.STRING },
    extractedMedicineHint: { type: Type.STRING, nullable: true },
  },
  required: ['suggestedRole', 'suggestedScenario', 'urgencyNote', 'extractedMedicineHint'],
};

const triageOutputSchema = wardTriageResponseSchema.omit({ source: true });

function classifyScenario(lower: string): ScenarioMode {
  if (/flood|rain|monsoon|road|blocked|बाढ़|बारिश/.test(lower)) {
    return 'monsoon_disruption';
  }
  if (/dengue|outbreak|surge|doubled|cases|fever|प्रकोप|डेंगू/.test(lower)) {
    return 'outbreak_surge';
  }
  if (/budget|fund|cost|short|बजट/.test(lower)) {
    return 'budget_constrained';
  }
  return 'normal';
}

function deterministicTriage(note: string, locale: Locale): TriageAssessment {
  const lower = note.toLowerCase();
  const isRural = /phc|rural|village|block|गाँव|ग्रामीण/.test(lower);
  const suggestedScenario = classifyScenario(lower);
  const suggestedRole: UserRole = isRural ? 'rural_phc_officer' : 'hospital_pharmacist';
  const scenarioLabel = SCENARIO_DISPLAY_NAMES[suggestedScenario];
  const roleLabel = ROLE_DISPLAY_NAMES[suggestedRole];
  const urgencyNote =
    locale === 'hi'
      ? `वार्ड संदेश से ${scenarioLabel} (${roleLabel}) की पहचान की गई।`
      : `Classified alert as ${scenarioLabel} for ${roleLabel}.`;

  return {
    suggestedRole,
    suggestedScenario,
    urgencyNote,
    extractedMedicineHint: null,
    source: 'deterministic_fallback',
  };
}

/** Ward alert triage adapter combining live Gemini extraction with deterministic fallback. */
export class WardTriageService implements WardTriagePort {
  public readonly name = 'ward_triage_service';
  private readonly generator: GeminiGenerator | null;
  private readonly logger: Logger;

  /** Construct triage service with optional Gemini generator and structured logger. */
  public constructor(generator: GeminiGenerator | null, logger: Logger) {
    this.generator = generator;
    this.logger = logger;
  }

  /** Parse unstructured ward text into validated role and scenario parameters. */
  public async triage(note: string, locale: Locale): Promise<TriageAssessment> {
    if (!this.generator) {
      return deterministicTriage(note, locale);
    }
    const parsed = await invokeGeminiChain({
      generator: this.generator,
      logger: this.logger,
      eventTag: 'gemini_triage',
      systemInstruction: TRIAGE_SYSTEM_PROMPT,
      prompt: `Locale: ${locale}\nAlert: ${fenceUntrustedText(note)}`,
      responseSchema: TRIAGE_SCHEMA,
      zodSchema: triageOutputSchema,
    });
    return parsed ? { ...parsed, source: 'gemini' } : deterministicTriage(note, locale);
  }
}
