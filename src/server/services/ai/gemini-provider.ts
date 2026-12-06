/**
 * Live Google Gemini implementation of AiInsightPort using @google/genai structured output.
 * Enforces >= 10s SDK timeout, model fallback chain, and Zod re-validation on every response.
 * Collaborators: src/server/config/ai-prompts.ts, gemini-chain.ts
 * Governs: SECURITY.md › Prompt Injection Defence, EFFICIENCY.md › Model Cascade
 */
import { GoogleGenAI, Type, type Schema } from '@google/genai';
import { decisionNarrativeSchema } from '../../../shared/types/plan-contracts.js';
import { buildNarrativePrompt, NARRATIVE_SYSTEM_PROMPT } from '../../config/ai-prompts.js';
import { LIMITS } from '../../config/limits.js';
import type { Logger } from '../../lib/logger.js';
import type { AiInsightPort, DecisionNarrative, NarrativeInput } from '../../types/ports.js';
import { invokeGeminiChain } from './gemini-chain.js';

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

const narrativeOutputSchema = decisionNarrativeSchema.omit({ source: true });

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
    const data = await invokeGeminiChain({
      generator: this.generator,
      logger: this.logger,
      eventTag: 'gemini_narrative',
      systemInstruction: NARRATIVE_SYSTEM_PROMPT,
      prompt: buildNarrativePrompt(input),
      responseSchema: NARRATIVE_RESPONSE_SCHEMA,
      zodSchema: narrativeOutputSchema,
    });
    if (!data) {
      throw new Error('All Gemini models failed to produce a valid narrative.');
    }
    return { ...data, source: 'gemini' };
  }
}
