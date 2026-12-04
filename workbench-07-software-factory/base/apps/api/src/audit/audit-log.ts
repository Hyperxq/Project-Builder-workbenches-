import type { Knex } from 'knex';

export type AuditEntry = {
  tenantId: string;
  actorId: string;
  action: 'create' | 'update' | 'delete';
  entity: string;
  entityId: string;
};

// Call with the same transaction as the mutation so both commit or neither does.
export async function recordAudit(trx: Knex.Transaction, entry: AuditEntry) {
  await trx('audit_log').insert({
    tenant_id: entry.tenantId,
    actor_id: entry.actorId,
    action: entry.action,
    entity: entry.entity,
    entity_id: entry.entityId,
  });
}
