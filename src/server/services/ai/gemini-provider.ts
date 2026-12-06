/**
 * Live Google Gemini implementation of AiInsightPort using @google/genai structured output.
 * Enforces >= 10s SDK timeout, model fallback chain, and Zod re-validation on every response.
 * Collaborators: src/server/config/ai-prompts.ts, src/server/config/limits.ts
 * Governs: SECURITY.md › Prompt Injection Defence, EFFICIENCY.md › Model Cascade
 */
import { GoogleGenAI, Type, type Schema } from '@google/genai';
import { decisionNarrativeSchema } from '../../../shared/types/plan-contracts.js';
import {
  buildNarrativePrompt,
  GEMINI_MODEL_CHAIN,
  NARRATIVE_SYSTEM_PROMPT,
} from '../../config/ai-prompts.js';
import { LIMITS } from '../../config/limits.js';
import type { Logger } from '../../lib/logger.js';
import type { AiInsightPort, DecisionNarrative, NarrativeInput } from '../../types/ports.js';

/** Minimal generator interface injected into GeminiInsightProvider for clean testing. */
export interface GeminiGenerator {
  generateJson(params: {
    readonly model: string;
    readonly systemInstruction: string;
    readonly prompt: string;
    readonly responseSchema: Schema;
  }): Promise<string | undefined>;
}

const NARRATIVE_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING },
    rootCause: { type: Type.STRING },
    prioritizedAction: { type: Type.STRING },
  },
  required: ['summary', 'rootCause', 'prioritizedAction'],
};

/** Build a production GeminiGenerator backed by @google/genai with bounded timeout. */
export function createSdkGenerator(apiKey: string): GeminiGenerator {
  const ai = new GoogleGenAI({ apiKey, httpOptions: { timeout: LIMITS.AI_TIMEOUT_MS } });
  return {
    async generateJson({ model, systemInstruction, prompt, responseSchema }) {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction,
          temperature: LIMITS.AI_TEMPERATURE,
          maxOutputTokens: LIMITS.AI_MAX_OUTPUT_TOKENS,
          responseMimeType: 'application/json',
          responseSchema,
        },
      });
      return response.text;
    },
  };
}

function parseValidatedNarrative(rawText: string | undefined): DecisionNarrative | null {
  if (!rawText) {
    return null;
  }
  const parsedJson: unknown = JSON.parse(rawText);
  const checked = decisionNarrativeSchema.omit({ source: true }).safeParse(parsedJson);
  if (!checked.success) {
    return null;
  }
  return { ...checked.data, source: 'gemini' };
}

/** Live Gemini narrative adapter cascading across GEMINI_MODEL_CHAIN before throwing. */
export class GeminiInsightProvider implements AiInsightPort {
  public readonly name = 'gemini';
  private readonly generator: GeminiGenerator;
  private readonly logger: Logger;

  /** Bind provider to an injected GeminiGenerator and structured logger. */
  public constructor(generator: GeminiGenerator, logger: Logger) {
    this.generator = generator;
    this.logger = logger;
  }

  /** Try each model in GEMINI_MODEL_CHAIN and return the first schema-valid narrative. */
  public async generate(input: NarrativeInput): Promise<DecisionNarrative> {
    const prompt = buildNarrativePrompt(input);
    for (const model of GEMINI_MODEL_CHAIN) {
      const result = await this.tryModel(model, prompt);
      if (result) {
        return result;
      }
    }
    throw new Error('All Gemini models failed to produce a valid narrative.');
  }

  private async tryModel(model: string, prompt: string): Promise<DecisionNarrative | null> {
    try {
      const rawText = await this.generator.generateJson({
        model,
        systemInstruction: NARRATIVE_SYSTEM_PROMPT,
        prompt,
        responseSchema: NARRATIVE_RESPONSE_SCHEMA,
      });
      const valid = parseValidatedNarrative(rawText);
      if (!valid) {
        this.logger.warn('gemini_invalid_schema_output', { model });
      }
      return valid;
    } catch (err) {
      this.logger.warn('gemini_model_failed', {
        model,
        error: err instanceof Error ? err.message : 'unknown',
      });
      return null;
    }
  }
}
