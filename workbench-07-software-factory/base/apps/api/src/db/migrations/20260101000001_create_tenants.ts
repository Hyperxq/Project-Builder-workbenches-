import type { Knex } from 'knex';

export async function up(db: Knex) {
  await db.schema.createTable('tenants', (t) => {
    t.uuid('id').primary().defaultTo(db.raw('gen_random_uuid()'));
    t.text('name').notNullable();
    t.timestamp('created_at', { useTz: true }).notNullable().defaultTo(db.fn.now());
  });
}

export async function down(db: Knex) {
  await db.schema.dropTable('tenants');
}
