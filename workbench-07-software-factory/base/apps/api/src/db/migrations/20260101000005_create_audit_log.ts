import type { Knex } from 'knex';

export async function up(db: Knex) {
  await db.schema.createTable('audit_log', (t) => {
    t.uuid('id').primary().defaultTo(db.raw('gen_random_uuid()'));
    t.uuid('tenant_id').notNullable().references('tenants.id');
    t.uuid('actor_id').notNullable().references('users.id');
    t.text('action').notNullable();
    t.text('entity').notNullable();
    t.uuid('entity_id').notNullable();
    t.timestamp('created_at', { useTz: true }).notNullable().defaultTo(db.fn.now());
    t.index(['tenant_id', 'entity', 'entity_id']);
  });
}

export async function down(db: Knex) {
  await db.schema.dropTable('audit_log');
}
