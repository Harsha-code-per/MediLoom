import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createLogger } from '../../../src/server/lib/logger.js';
import { JsonFileTransferRepository } from '../../../src/server/services/repository/json-file-repo.js';

describe('JsonFileTransferRepository', () => {
  it('returns empty list when file is absent and persists upserted records', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'mediloom-repo-'));
    const repo = new JsonFileTransferRepository(
      path.join(dir, 'transfers.json'),
      createLogger('error'),
    );

    expect(await repo.list()).toEqual([]);
    await repo.save({
      id: 'tx-1',
      medicineName: 'Medicine X',
      fromFacility: 'Facility B',
      toFacility: 'Facility A',
      units: 15,
      status: 'approved',
      updatedAt: '2026-12-06T04:00:00.000Z',
    });
    await repo.save({
      id: 'tx-1',
      medicineName: 'Medicine X',
      fromFacility: 'Facility B',
      toFacility: 'Facility A',
      units: 15,
      status: 'dispatched',
      updatedAt: '2026-12-06T05:00:00.000Z',
    });
    const list = await repo.list();
    expect(list).toHaveLength(1);
    expect(list[0]?.status).toBe('dispatched');

    await rm(dir, { recursive: true, force: true });
  });
});
