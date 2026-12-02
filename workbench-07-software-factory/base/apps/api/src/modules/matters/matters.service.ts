import type { CreateMatterInput, MatterListQuery, UpdateMatterInput } from '@base/contracts';
import { recordAudit } from '../../audit/audit-log';
import { db } from '../../db/knex';
import { notFound } from '../../http/errors';
import { parsePagination, toPage } from '../../http/pagination';
import { logger } from '../../logging/logger';
import * as repository from './matters.repository';

export type Actor = { tenantId: string; actorId: string };

export async function listMatters(tenantId: string, query: MatterListQuery) {
  const page = parsePagination(query);
  const { items, total } = await repository.list(db, tenantId, { status: query.status }, page);
  return toPage(items, total, page);
}

export async function getMatter(tenantId: string, id: string) {
  const matter = await repository.findById(db, tenantId, id);
  if (!matter) throw notFound('Matter');
  return matter;
}

export function createMatter(actor: Actor, input: CreateMatterInput) {
  return db.transaction(async (trx) => {
    const matter = await repository.insert(trx, actor.tenantId, input);
    await recordAudit(trx, { ...actor, action: 'create', entity: 'matter', entityId: matter.id });
    logger.info('matter_created', { matterId: matter.id });
    return matter;
  });
}

export function updateMatter(actor: Actor, id: string, input: UpdateMatterInput) {
  return db.transaction(async (trx) => {
    const matter = await repository.update(trx, actor.tenantId, id, input);
    if (!matter) throw notFound('Matter');
    await recordAudit(trx, { ...actor, action: 'update', entity: 'matter', entityId: id });
    return matter;
  });
}

export function deleteMatter(actor: Actor, id: string) {
  return db.transaction(async (trx) => {
    const deleted = await repository.softDelete(trx, actor.tenantId, id);
    if (!deleted) throw notFound('Matter');
    await recordAudit(trx, { ...actor, action: 'delete', entity: 'matter', entityId: id });
  });
}
