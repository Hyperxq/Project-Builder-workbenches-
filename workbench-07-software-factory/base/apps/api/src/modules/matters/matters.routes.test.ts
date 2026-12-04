import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../app';
import { db } from '../../db/knex';
import { authHeaders, createMember, createTenant, resetDb } from '../../test/helpers';

const app = buildApp();

describe('matters routes', () => {
  let tenantId: string;
  let admin: Record<string, string>;
  let viewer: Record<string, string>;

  beforeEach(async () => {
    await resetDb();
    tenantId = await createTenant();
    admin = authHeaders(await createMember(tenantId, 'admin'), tenantId);
    viewer = authHeaders(await createMember(tenantId, 'viewer'), tenantId);
  });

  it('answers 401 without credentials', async () => {
    const res = await request(app).get('/api/matters');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('unauthenticated');
  });

  it('answers 403 when the user has no membership in the tenant', async () => {
    const stranger = authHeaders(randomUUID(), tenantId);
    expect((await request(app).get('/api/matters').set(stranger)).status).toBe(403);
  });

  it('lets a viewer read but not create', async () => {
    expect((await request(app).get('/api/matters').set(viewer)).status).toBe(200);
    const res = await request(app).post('/api/matters').set(viewer).send({ title: 'A', clientName: 'B' });
    expect(res.status).toBe(403);
  });

  it('creates, reads, updates and deletes a matter', async () => {
    const created = await request(app).post('/api/matters').set(admin).send({ title: 'A', clientName: 'B' });
    expect(created.status).toBe(201);
    const id = created.body.id;

    expect((await request(app).get(`/api/matters/${id}`).set(admin)).body.title).toBe('A');
    const patched = await request(app).patch(`/api/matters/${id}`).set(admin).send({ status: 'closed' });
    expect(patched.body.status).toBe('closed');
    expect((await request(app).delete(`/api/matters/${id}`).set(admin)).status).toBe(204);
    expect((await request(app).get(`/api/matters/${id}`).set(admin)).status).toBe(404);
    expect(await db('audit_log').count({ count: '*' }).first()).toMatchObject({ count: '3' });
  });

  it('paginates lists', async () => {
    for (const title of ['A', 'B', 'C']) {
      await request(app).post('/api/matters').set(admin).send({ title, clientName: 'X' });
    }
    const res = await request(app).get('/api/matters?page=2&pageSize=2').set(admin);
    expect(res.body).toMatchObject({ page: 2, pageSize: 2, total: 3 });
    expect(res.body.items).toHaveLength(1);
  });

  it('rejects invalid input with the error envelope', async () => {
    const res = await request(app).post('/api/matters').set(admin).send({ title: '' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('validation_error');
    expect((await request(app).get('/api/matters?pageSize=1000').set(admin)).status).toBe(400);
  });

  it('hides matters of other tenants', async () => {
    const otherTenant = await createTenant();
    const other = authHeaders(await createMember(otherTenant, 'admin'), otherTenant);
    const created = await request(app).post('/api/matters').set(other).send({ title: 'A', clientName: 'B' });
    expect((await request(app).get(`/api/matters/${created.body.id}`).set(admin)).status).toBe(404);
    expect((await request(app).get('/api/matters').set(admin)).body.total).toBe(0);
  });
});
