/**
 * In-memory implementation of the TransferRepository port for local execution and tests.
 * Stores approved redistribution decisions without requiring external database credentials.
 * Collaborators: src/server/types/ports.ts, src/server/index.ts
 * Governs: docs/DECISIONS.md › ADR-003 (Ports and Adapters)
 */
import type { TransferDecisionRecord, TransferRepository } from '../../types/ports.js';

/** In-memory TransferRepository adapter preserving insertion order. */
export class InMemoryTransferRepository implements TransferRepository {
  private readonly records = new Map<string, TransferDecisionRecord>();

  /** Return all stored transfer authorization records as a snapshot array. */
  public list(): Promise<readonly TransferDecisionRecord[]> {
    return Promise.resolve([...this.records.values()]);
  }

  /** Persist or update a transfer decision record keyed by its identifier. */
  public save(record: TransferDecisionRecord): Promise<TransferDecisionRecord> {
    this.records.set(record.id, record);
    return Promise.resolve(record);
  }
}
