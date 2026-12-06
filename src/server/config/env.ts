/**
 * Validated runtime environment configuration following Twelve-Factor principles.
 * Fails fast on invalid startup configuration while keeping secrets optional for offline fallbacks.
 * Collaborators: src/server/index.ts, src/server/config/limits.ts
 * Governs: SECURITY.md › Secret Handling, docs/DECISIONS.md › ADR-002
 */
import { z } from 'zod';
import { LIMITS } from './limits.js';

z.config({ jitless: true });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65_535).default(LIMITS.DEFAULT_PORT),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  ALLOWED_ORIGINS: z.string().default(''),
  GEMINI_API_KEY: z.string().trim().optional(),
  TRANSFER_STORE_PATH: z.string().trim().min(1).optional(),
});

/** Typed application configuration parsed from process environment. */
export type AppEnv = z.infer<typeof envSchema>;

/** Parse and validate environment variables once at the composition root. */
export function parseEnv(raw: Record<string, string | undefined>): AppEnv {
  return envSchema.parse(raw);
}
