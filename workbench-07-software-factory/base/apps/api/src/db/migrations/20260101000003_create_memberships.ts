import type { Knex } from 'knex';

export async function up(db: Knex) {
  await db.schema.createTable('memberships', (t) => {
    t.uuid('id').primary().defaultTo(db.raw('gen_random_uuid()'));
    t.uuid('user_id').notNullable().references('users.id');
    t.uuid('tenant_id').notNullable().references('tenants.id');
    t.text('role').notNullable();
    t.unique(['user_id', 'tenant_id']);
  });
}

export async function down(db: Knex) {
  await db.schema.dropTable('memberships');
}
