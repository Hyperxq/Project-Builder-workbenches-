import type { Knex } from 'knex';

export async function up(db: Knex) {
  await db.schema.createTable('parties', (t) => {
    t.uuid('id').primary().defaultTo(db.raw('gen_random_uuid()'));
    t.uuid('tenant_id').notNullable().references('tenants.id');
    t.uuid('matter_id').notNullable().references('matters.id');
    t.text('name').notNullable();
    t.text('role').notNullable();
    t.text('email').notNullable();
    t.text('phone').nullable();
    t.timestamp('created_at', { useTz: true }).notNullable().defaultTo(db.fn.now());
    t.index(['tenant_id', 'matter_id']);
  });
}

export async function down(db: Knex) {
  await db.schema.dropTable('parties');
}
