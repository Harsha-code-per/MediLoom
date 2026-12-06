/**
 * Schema-validated, atomic JSON file adapter for TransferRepository.
 * Ensures disk corruption cannot poison domain state and writes survive mid-process crashes.
 * Collaborators: src/server/types/ports.ts, src/shared/types/plan-contracts.ts
 * Governs: docs/DECISIONS.md › ADR-003 (Ports and Adapters), SECURITY.md › Boundary Validation
 */
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { transferDecisionRecordSchema } from '../../../shared/types/plan-contracts.js';
import type { Logger } from '../../lib/logger.js';
import type { TransferDecisionRecord, TransferRepository } from '../../types/ports.js';

const ledgerSchema = transferDecisionRecordSchema.array();

/** File-backed TransferRepository adapter storing authorized transfers atomically on disk. */
export class JsonFileTransferRepository implements TransferRepository {
  private readonly filePath: string;
  private readonly logger: Logger;

  /** Bind repository to an absolute or workspace-relative JSON ledger file path. */
  public constructor(filePath: string, logger: Logger) {
    this.filePath = path.resolve(filePath);
    this.logger = logger;
  }

  /** Load and schema-validate persisted transfer authorization records from disk. */
  public async list(): Promise<readonly TransferDecisionRecord[]> {
    let content: string;
    try {
      content = await readFile(this.filePath, 'utf8');
    } catch (err) {
      this.logger.debug('transfer_repo_read_empty', {
        filePath: this.filePath,
        reason: err instanceof Error ? err.message : 'missing',
      });
      return [];
    }
    return this.parseLedger(content);
  }

  /** Atomically upsert one transfer authorization record and commit it to disk. */
  public async save(record: TransferDecisionRecord): Promise<TransferDecisionRecord> {
    const existing = await this.list();
    const next = [...existing.filter((item) => item.id !== record.id), record];
    const dir = path.dirname(this.filePath);
    await mkdir(dir, { recursive: true });
    const tempPath = path.join(dir, `.${path.basename(this.filePath)}.${randomUUID()}.tmp`);
    await writeFile(tempPath, JSON.stringify(next, null, 2), 'utf8');
    await rename(tempPath, this.filePath);
    return record;
  }

  private parseLedger(content: string): readonly TransferDecisionRecord[] {
    try {
      const parsed = ledgerSchema.safeParse(JSON.parse(content));
      if (!parsed.success) {
        this.logger.warn('transfer_repo_invalid_schema', { filePath: this.filePath });
        return [];
      }
      return parsed.data;
    } catch (err) {
      this.logger.warn('transfer_repo_corrupt_json', {
        filePath: this.filePath,
        reason: err instanceof Error ? err.message : 'parse_error',
      });
      return [];
    }
  }
}
