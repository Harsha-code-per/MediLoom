/**
 * Bounded in-memory LRU + TTL cache for AI insights and deterministic computations.
 * Prevents duplicate upstream model calls without unbounded memory growth.
 * Collaborators: src/server/services/ai/cached-provider.ts
 * Governs: EFFICIENCY.md › Request Deduplication
 */

interface CacheEntry<T> {
  readonly value: T;
  readonly expiresAt: number;
}

/** Least-recently-used key-value store with per-entry expiration. */
export class LruTtlCache<T> {
  private readonly store = new Map<string, CacheEntry<T>>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;

  /** Initialize a cache bounded by entry count and TTL milliseconds. */
  public constructor(maxEntries: number, ttlMs: number) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
  }

  /** Return a fresh cached value and promote it, or undefined when missing or expired. */
  public get(key: string, nowMs = Date.now()): T | undefined {
    const entry = this.store.get(key);
    if (!entry) {
      return undefined;
    }
    if (entry.expiresAt <= nowMs) {
      this.store.delete(key);
      return undefined;
    }
    this.store.delete(key);
    this.store.set(key, entry);
    return entry.value;
  }

  /** Store a value under key, evicting the oldest entry when at capacity. */
  public set(key: string, value: T, nowMs = Date.now()): void {
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, { value, expiresAt: nowMs + this.ttlMs });
  }
}
