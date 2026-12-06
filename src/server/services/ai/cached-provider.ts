/**
 * Caching and fallback Decorator around AiInsightPort.
 * Deduplicates live Gemini calls by SHA-256 request key and falls back safely on failure.
 * Collaborators: src/server/lib/cache.ts, src/server/types/ports.ts
 * Governs: EFFICIENCY.md › AI Caching, docs/DECISIONS.md › ADR-003 (Decorator Pattern)
 */
import { createHash } from 'node:crypto';
import { LIMITS } from '../../config/limits.js';
import { LruTtlCache } from '../../lib/cache.js';
import type { Logger } from '../../lib/logger.js';
import type { AiInsightPort, DecisionNarrative, NarrativeInput } from '../../types/ports.js';

function hashInput(input: NarrativeInput): string {
  const payload = JSON.stringify({
    locale: input.locale,
    role: input.role,
    scenario: input.scenario,
    wardNote: input.wardNote ?? '',
    factsSummary: input.factsSummary,
  });
  return createHash('sha256').update(payload).digest('hex');
}

/** Decorator adding SHA-256 LRU caching and deterministic fallback around a primary AI port. */
export class CachedFallbackInsightProvider implements AiInsightPort {
  public readonly name = 'cached_fallback_decorator';
  private readonly cache = new LruTtlCache<DecisionNarrative>(
    LIMITS.CACHE_MAX_ENTRIES,
    LIMITS.CACHE_TTL_MS,
  );
  private readonly primary: AiInsightPort | null;
  private readonly fallback: AiInsightPort;
  private readonly logger: Logger;

  /** Wrap an optional live AI port with a required deterministic fallback port. */
  public constructor(primary: AiInsightPort | null, fallback: AiInsightPort, logger: Logger) {
    this.primary = primary;
    this.fallback = fallback;
    this.logger = logger;
  }

  /** Return cached live result, invoke primary AI, or degrade gracefully to fallback. */
  public async generate(input: NarrativeInput): Promise<DecisionNarrative> {
    if (!this.primary) {
      return this.fallback.generate(input);
    }
    const key = hashInput(input);
    const cached = this.cache.get(key);
    if (cached) {
      return cached;
    }
    try {
      const live = await this.primary.generate(input);
      this.cache.set(key, live);
      return live;
    } catch (err) {
      this.logger.warn('ai_fallback_activated', {
        reason: err instanceof Error ? err.message : 'primary_failed',
      });
      return this.fallback.generate(input);
    }
  }
}
