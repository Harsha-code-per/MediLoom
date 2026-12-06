/**
 * Domain, transport, security, and AI operational thresholds for MediLoom.
 * Keeps every numeric threshold named and defined in one configuration module.
 * Collaborators: middleware/*, services/ai/*, features/*
 * Governs: EFFICIENCY.md › Bounded Execution, SECURITY.md › Input Limits
 */

/** Operational constants shared across server layers and domain engines. */
export const LIMITS = {
  DEFAULT_PORT: 8080,
  BODY_MAX_BYTES: 65_536,
  RATE_WINDOW_MS: 60_000,
  RATE_MAX_REQUESTS: 60,
  RATE_LIMIT_MAX_BUCKETS: 2_048,
  HTTP_TIMEOUT_MS: 12_000,
  /** Gemini SDK rejects deadlines shorter than 10 seconds. */
  AI_TIMEOUT_MS: 15_000,
  AI_TEMPERATURE: 0.2,
  AI_MAX_OUTPUT_TOKENS: 900,
  CACHE_MAX_ENTRIES: 128,
  CACHE_TTL_MS: 300_000,
  STATIC_MAX_AGE_SECONDS: 31_536_000,
  MIN_DONOR_BUFFER_DAYS: 10,
  CRITICAL_STOCKOUT_DAYS: 5,
  WARNING_STOCKOUT_DAYS: 12,
  CRITICAL_EXPIRY_DAYS: 14,
  WARNING_EXPIRY_DAYS: 45,
} as const;
