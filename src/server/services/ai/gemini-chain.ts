/**
 * Shared Gemini model-chain invocation and Zod response parsing helper.
 * Eliminates duplicate retry, timeout-error logging, and schema-validation loops across AI adapters.
 * Collaborators: gemini-provider.ts, triage-provider.ts, src/server/config/ai-prompts.ts
 * Governs: CODE_QUALITY.md › Zero Duplication, SECURITY.md › Schema Validation
 */
import type { Schema } from '@google/genai';
import type { ZodType } from 'zod';
import { GEMINI_MODEL_CHAIN } from '../../config/ai-prompts.js';
import type { Logger } from '../../lib/logger.js';
import type { GeminiGenerator } from './gemini-provider.js';

/** Parameters required to run a schema-validated structured Gemini model cascade. */
export interface GeminiChainInput<T> {
  readonly generator: GeminiGenerator;
  readonly logger: Logger;
  readonly eventTag: string;
  readonly systemInstruction: string;
  readonly prompt: string;
  readonly responseSchema: Schema;
  readonly zodSchema: ZodType<T>;
}

/** Iterate through GEMINI_MODEL_CHAIN and return the first schema-valid parsed JSON result. */
export async function invokeGeminiChain<T>(input: GeminiChainInput<T>): Promise<T | null> {
  for (const model of GEMINI_MODEL_CHAIN) {
    try {
      const rawText = await input.generator.generateJson({
        model,
        systemInstruction: input.systemInstruction,
        prompt: input.prompt,
        responseSchema: input.responseSchema,
      });
      if (!rawText) {
        continue;
      }
      const checked = input.zodSchema.safeParse(JSON.parse(rawText));
      if (checked.success) {
        return checked.data;
      }
      input.logger.warn(`${input.eventTag}_invalid_schema`, { model });
    } catch (err) {
      input.logger.warn(`${input.eventTag}_model_failed`, {
        model,
        error: err instanceof Error ? err.message : 'unknown',
      });
    }
  }
  return null;
}
