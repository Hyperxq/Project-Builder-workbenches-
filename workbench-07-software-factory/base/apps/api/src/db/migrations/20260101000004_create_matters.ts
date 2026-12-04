import type { Knex } from 'knex';

export async function up(db: Knex) {
  await db.schema.createTable('matters', (t) => {
    t.uuid('id').primary().defaultTo(db.raw('gen_random_uuid()'));
    t.uuid('tenant_id').notNullable().references('tenants.id');
    t.text('title').notNullable();
    t.text('client_name').notNullable();
    t.text('status').notNullable().defaultTo('open');
    t.timestamp('created_at', { useTz: true }).notNullable().defaultTo(db.fn.now());
    t.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(db.fn.now());
    t.timestamp('deleted_at', { useTz: true }).nullable();
    t.index(['tenant_id', 'created_at']);
  });
}

export async function down(db: Knex) {
  await db.schema.dropTable('matters');
}
