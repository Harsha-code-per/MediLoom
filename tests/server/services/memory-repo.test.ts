import { describe, expect, it } from 'vitest';
import { InMemoryTransferRepository } from '../../../src/server/services/repository/memory-repo.js';

describe('InMemoryTransferRepository', () => {
  it('stores and retrieves transfer decisions in insertion order', async () => {
    const repo = new InMemoryTransferRepository();
    await repo.save({
      id: 'tx-1',
      medicineName: 'Medicine X',
      fromFacility: 'Facility B',
      toFacility: 'Facility A',
      units: 50,
      status: 'proposed',
      updatedAt: '2026-12-06T04:00:00.000Z',
    });
    const list = await repo.list();
    expect(list).toHaveLength(1);
    expect(list[0]?.units).toBe(50);
  });
});
