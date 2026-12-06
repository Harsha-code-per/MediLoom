import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createLogger } from '../../../src/server/lib/logger.js';
import { JsonFileTransferRepository } from '../../../src/server/services/repository/json-file-repo.js';

describe('JsonFileTransferRepository', () => {
  it('persists atomically without leaving temp files and upserts by id', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'mediloom-repo-'));
    const ledgerPath = path.join(dir, 'transfers.json');
    const repo = new JsonFileTransferRepository(ledgerPath, createLogger('error'));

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
    expect(await readdir(dir)).toEqual(['transfers.json']);

    await rm(dir, { recursive: true, force: true });
  });

  it('rejects corrupt JSON and invalid schema files safely without crashing', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'mediloom-repo-bad-'));
    const ledgerPath = path.join(dir, 'transfers.json');
    const repo = new JsonFileTransferRepository(ledgerPath, createLogger('error'));

    await writeFile(ledgerPath, '{broken-json', 'utf8');
    expect(await repo.list()).toEqual([]);

    await writeFile(ledgerPath, JSON.stringify([{ unexpected: 'shape' }]), 'utf8');
    expect(await repo.list()).toEqual([]);

    await rm(dir, { recursive: true, force: true });
  });
});
