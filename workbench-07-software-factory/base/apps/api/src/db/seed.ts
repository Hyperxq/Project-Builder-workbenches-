import { db } from './knex';

export const SEED = {
  tenants: {
    acme: '00000000-0000-4000-8000-0000000000a1',
    globex: '00000000-0000-4000-8000-0000000000b1',
  },
  users: {
    alice: '00000000-0000-4000-8000-000000000a01',
    bob: '00000000-0000-4000-8000-000000000b01',
    carol: '00000000-0000-4000-8000-000000000c01',
  },
};

await db('tenants')
  .insert([
    { id: SEED.tenants.acme, name: 'Acme Legal' },
    { id: SEED.tenants.globex, name: 'Globex Law' },
  ])
  .onConflict('id')
  .ignore();

await db('users')
  .insert([
    { id: SEED.users.alice, email: 'alice@example.test', name: 'Alice Admin' },
    { id: SEED.users.bob, email: 'bob@example.test', name: 'Bob Member' },
    { id: SEED.users.carol, email: 'carol@example.test', name: 'Carol Viewer' },
  ])
  .onConflict('id')
  .ignore();

await db('memberships')
  .insert([
    { user_id: SEED.users.alice, tenant_id: SEED.tenants.acme, role: 'admin' },
    { user_id: SEED.users.bob, tenant_id: SEED.tenants.acme, role: 'member' },
    { user_id: SEED.users.carol, tenant_id: SEED.tenants.globex, role: 'viewer' },
    { user_id: SEED.users.alice, tenant_id: SEED.tenants.globex, role: 'admin' },
  ])
  .onConflict(['user_id', 'tenant_id'])
  .ignore();

const matters = [
  { id: '00000000-0000-4000-8000-00000000f001', tenant_id: SEED.tenants.acme, title: 'Contract review', client_name: 'Initech' },
  { id: '00000000-0000-4000-8000-00000000f002', tenant_id: SEED.tenants.acme, title: 'Lease dispute', client_name: 'Umbrella' },
  { id: '00000000-0000-4000-8000-00000000f003', tenant_id: SEED.tenants.globex, title: 'Merger due diligence', client_name: 'Hooli' },
];
await db('matters').insert(matters).onConflict('id').ignore();

const parties = [
  { tenant_id: SEED.tenants.acme, matter_id: matters[0]!.id, name: 'Priya Raman', role: 'client', email: 'priya@initech.example.test', phone: '+1-555-0141' },
  { tenant_id: SEED.tenants.acme, matter_id: matters[0]!.id, name: 'Tom Becker', role: 'counsel', email: 'tom@becker-law.example.test', phone: null },
  { tenant_id: SEED.tenants.acme, matter_id: matters[1]!.id, name: 'Lena Ortiz', role: 'opposing', email: 'lena@umbrella.example.test', phone: '+1-555-0173' },
  { tenant_id: SEED.tenants.globex, matter_id: matters[2]!.id, name: 'Sam Okoye', role: 'witness', email: 'sam@hooli.example.test', phone: null },
];
if ((await db('parties').count({ count: '*' }).first())?.count === '0') await db('parties').insert(parties);

await db.destroy();
