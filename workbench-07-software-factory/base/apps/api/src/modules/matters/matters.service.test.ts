import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../db/knex';
import { createMember, createTenant, resetDb } from '../../test/helpers';
import * as service from './matters.service';

describe('matters service', () => {
  let actor: { tenantId: string; actorId: string };

  beforeEach(async () => {
    await resetDb();
    const tenantId = await createTenant();
    actor = { tenantId, actorId: await createMember(tenantId) };
  });

  it('creates a matter and one audit row', async () => {
    const matter = await service.createMatter(actor, { title: 'Lease', clientName: 'Initech' });
    const audit = await db('audit_log').where({ entity_id: matter.id });
    expect(audit).toHaveLength(1);
    expect(audit[0]).toMatchObject({ action: 'create', entity: 'matter', actor_id: actor.actorId });
  });

  it('updates a matter and audits it', async () => {
    const matter = await service.createMatter(actor, { title: 'Lease', clientName: 'Initech' });
    const updated = await service.updateMatter(actor, matter.id, { status: 'closed' });
    expect(updated.status).toBe('closed');
    expect(await db('audit_log').where({ action: 'update', entity_id: matter.id })).toHaveLength(1);
  });

  it('deletes softly and audits it', async () => {
    const matter = await service.createMatter(actor, { title: 'Lease', clientName: 'Initech' });
    await service.deleteMatter(actor, matter.id);
    await expect(service.getMatter(actor.tenantId, matter.id)).rejects.toMatchObject({ status: 404 });
    expect(await db('matters').where({ id: matter.id }).whereNotNull('deleted_at')).toHaveLength(1);
    expect(await db('audit_log').where({ action: 'delete', entity_id: matter.id })).toHaveLength(1);
  });

  it('rolls back everything when the audit write fails', async () => {
    await expect(
      service.createMatter({ ...actor, actorId: randomUUID() }, { title: 'X', clientName: 'Y' }),
    ).rejects.toThrow();
    expect(await db('matters')).toHaveLength(0);
  });

  it('lists a page with totals', async () => {
    await service.createMatter(actor, { title: 'A', clientName: 'C' });
    await service.createMatter(actor, { title: 'B', clientName: 'C' });
    const result = await service.listMatters(actor.tenantId, { page: 1, pageSize: 1 });
    expect(result).toMatchObject({ page: 1, pageSize: 1, total: 2 });
    expect(result.items).toHaveLength(1);
  });

  it('reports not found for unknown ids', async () => {
    await expect(service.updateMatter(actor, randomUUID(), { title: 'Z' })).rejects.toMatchObject({
      status: 404,
    });
  });
});
