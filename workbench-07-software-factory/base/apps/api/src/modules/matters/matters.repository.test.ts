import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../db/knex';
import { createTenant, resetDb } from '../../test/helpers';
import * as repository from './matters.repository';

const page = { page: 1, pageSize: 10, offset: 0 };

describe('matters repository', () => {
  let tenantId: string;
  let otherTenantId: string;

  beforeEach(async () => {
    await resetDb();
    tenantId = await createTenant('A');
    otherTenantId = await createTenant('B');
  });

  it('inserts and finds a matter inside its tenant', async () => {
    const matter = await repository.insert(db, tenantId, { title: 'Lease', clientName: 'Initech' });
    expect(await repository.findById(db, tenantId, matter.id)).toEqual(matter);
  });

  it('never returns another tenant matters', async () => {
    const matter = await repository.insert(db, otherTenantId, { title: 'Hidden', clientName: 'X' });
    expect(await repository.findById(db, tenantId, matter.id)).toBeUndefined();
    const result = await repository.list(db, tenantId, {}, page);
    expect(result).toEqual({ items: [], total: 0 });
  });

  it('paginates and counts the full set', async () => {
    for (let i = 0; i < 3; i++) {
      await repository.insert(db, tenantId, { title: `M${i}`, clientName: 'C' });
    }
    const result = await repository.list(db, tenantId, {}, { page: 2, pageSize: 2, offset: 2 });
    expect(result.items).toHaveLength(1);
    expect(result.total).toBe(3);
  });

  it('filters by status', async () => {
    const matter = await repository.insert(db, tenantId, { title: 'A', clientName: 'C' });
    await repository.insert(db, tenantId, { title: 'B', clientName: 'C' });
    await repository.update(db, tenantId, matter.id, { status: 'closed' });
    const result = await repository.list(db, tenantId, { status: 'closed' }, page);
    expect(result.items.map((m) => m.id)).toEqual([matter.id]);
  });

  it('soft deletes: the row stays but disappears from reads', async () => {
    const matter = await repository.insert(db, tenantId, { title: 'A', clientName: 'C' });
    expect(await repository.softDelete(db, tenantId, matter.id)).toBe(true);
    expect(await repository.findById(db, tenantId, matter.id)).toBeUndefined();
    const row = await db('matters').where({ id: matter.id }).first();
    expect(row.deleted_at).not.toBeNull();
  });

  it('does not update or delete across tenants', async () => {
    const matter = await repository.insert(db, otherTenantId, { title: 'A', clientName: 'C' });
    expect(await repository.update(db, tenantId, matter.id, { title: 'Z' })).toBeUndefined();
    expect(await repository.softDelete(db, tenantId, randomUUID())).toBe(false);
    expect(await repository.softDelete(db, tenantId, matter.id)).toBe(false);
  });
});
