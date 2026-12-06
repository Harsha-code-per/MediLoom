/**
 * Ward alert triage service extracting structured role and scenario context from free text.
 * Uses Gemini structured JSON when configured and falls back to keyword rules offline.
 * Collaborators: src/server/config/ai-prompts.ts, src/shared/types/plan-contracts.ts
 * Governs: PROBLEM_ALIGNMENT.md › Plain-Language Intake, SECURITY.md › Prompt Injection Defence
 */
import { Type, type Schema } from '@google/genai';
import { wardTriageResponseSchema } from '../../../shared/types/plan-contracts.js';
import {
  fenceUntrustedText,
  GEMINI_MODEL_CHAIN,
  TRIAGE_SYSTEM_PROMPT,
} from '../../config/ai-prompts.js';
import type { Logger } from '../../lib/logger.js';
import type { TriageAssessment, WardTriagePort } from '../../types/ports.js';
import { ROLE_LABELS, SCENARIO_LABELS } from './fallback-provider.js';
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

function classifyScenario(
  lower: string,
): 'normal' | 'outbreak_surge' | 'monsoon_disruption' | 'budget_constrained' {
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

function deterministicTriage(note: string, locale: 'en' | 'hi'): TriageAssessment {
  const lower = note.toLowerCase();
  const isRural = /phc|rural|village|block|गाँव|ग्रामीण/.test(lower);
  const suggestedScenario = classifyScenario(lower);
  const suggestedRole = isRural ? 'rural_phc_officer' : 'hospital_pharmacist';
  const scenarioLabel = SCENARIO_LABELS[suggestedScenario] ?? suggestedScenario;
  const roleLabel = ROLE_LABELS[suggestedRole] ?? suggestedRole;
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
  public async triage(note: string, locale: 'en' | 'hi'): Promise<TriageAssessment> {
    if (!this.generator) {
      return deterministicTriage(note, locale);
    }
    const prompt = `Locale: ${locale}\nAlert: ${fenceUntrustedText(note)}`;
    for (const model of GEMINI_MODEL_CHAIN) {
      const parsed = await this.tryModel(model, prompt);
      if (parsed) {
        return parsed;
      }
    }
    return deterministicTriage(note, locale);
  }

  private async tryModel(model: string, prompt: string): Promise<TriageAssessment | null> {
    if (!this.generator) {
      return null;
    }
    try {
      const raw = await this.generator.generateJson({
        model,
        systemInstruction: TRIAGE_SYSTEM_PROMPT,
        prompt,
        responseSchema: TRIAGE_SCHEMA,
      });
      if (!raw) {
        return null;
      }
      const checked = wardTriageResponseSchema.omit({ source: true }).safeParse(JSON.parse(raw));
      return checked.success ? { ...checked.data, source: 'gemini' } : null;
    } catch (err) {
      this.logger.warn('triage_model_failed', {
        model,
        error: err instanceof Error ? err.message : 'unknown',
      });
      return null;
    }
  }
}
