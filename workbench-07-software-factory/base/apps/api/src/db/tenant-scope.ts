import type { Knex } from 'knex';

export type Executor = Knex | Knex.Transaction;

// Every tenant-owned table carries tenant_id and deleted_at. Repositories start
// every query from this builder so cross-tenant and soft-deleted rows never leak.
export function scoped(db: Executor, table: string, tenantId: string) {
  return db(table).where(`${table}.tenant_id`, tenantId).whereNull(`${table}.deleted_at`);
}
