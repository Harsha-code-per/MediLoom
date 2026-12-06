/**
 * JSON file-backed implementation of TransferRepository for durable local or container runs.
 * Gives TransferRepository a second concrete adapter alongside InMemoryTransferRepository.
 * Collaborators: src/server/types/ports.ts, src/server/lib/logger.ts
 * Governs: docs/DECISIONS.md › ADR-003 (Ports and Adapters)
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Logger } from '../../lib/logger.js';
import type { TransferDecisionRecord, TransferRepository } from '../../types/ports.js';

/** File-backed TransferRepository adapter storing authorized transfers as JSON. */
export class JsonFileTransferRepository implements TransferRepository {
  private readonly filePath: string;
  private readonly logger: Logger;

  /** Bind repository to an absolute or workspace-relative JSON file path. */
  public constructor(filePath: string, logger: Logger) {
    this.filePath = filePath;
    this.logger = logger;
  }

  /** Load all persisted transfer authorization records from disk. */
  public async list(): Promise<readonly TransferDecisionRecord[]> {
    try {
      const content = await readFile(this.filePath, 'utf8');
      return JSON.parse(content) as TransferDecisionRecord[];
    } catch (err) {
      this.logger.debug('transfer_repo_read_empty', {
        filePath: this.filePath,
        reason: err instanceof Error ? err.message : 'missing',
      });
      return [];
    }
  }

  /** Upsert one transfer authorization record and write the updated ledger to disk. */
  public async save(record: TransferDecisionRecord): Promise<TransferDecisionRecord> {
    const existing = await this.list();
    const filtered = existing.filter((item) => item.id !== record.id);
    const next = [...filtered, record];
    await mkdir(path.dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(next, null, 2), 'utf8');
    return record;
  }
}
