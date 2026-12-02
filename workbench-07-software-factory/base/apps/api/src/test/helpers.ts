import { randomUUID } from 'node:crypto';
import { db } from '../db/knex';

export type Role = 'admin' | 'member' | 'viewer';

export async function resetDb() {
  await db.raw('TRUNCATE audit_log, matters, memberships, users, tenants RESTART IDENTITY CASCADE');
}

export async function createTenant(name = 'Tenant') {
  const id = randomUUID();
  await db('tenants').insert({ id, name });
  return id;
}

export async function createMember(tenantId: string, role: Role = 'admin') {
  const id = randomUUID();
  await db('users').insert({ id, email: `${id}@example.test`, name: 'Test User' });
  await db('memberships').insert({ user_id: id, tenant_id: tenantId, role });
  return id;
}

export function authHeaders(userId: string, tenantId: string) {
  return { Authorization: `Bearer dev:${userId}`, 'X-Tenant-Id': tenantId };
}
