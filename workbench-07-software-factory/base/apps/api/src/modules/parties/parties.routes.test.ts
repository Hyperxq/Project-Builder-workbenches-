import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../app';
import { authHeaders, createMember, createTenant, resetDb } from '../../test/helpers';

const app = buildApp();

describe('parties routes', () => {
  let tenantId: string;
  let admin: Record<string, string>;
  let matterId: string;

  beforeEach(async () => {
    await resetDb();
    tenantId = await createTenant();
    admin = authHeaders(await createMember(tenantId, 'admin'), tenantId);
    const matter = await request(app).post('/api/matters').set(admin).send({ title: 'A', clientName: 'B' });
    matterId = matter.body.id;
  });

  const party = (over = {}) => ({
    matterId,
    name: 'Dana Whitfield',
    role: 'witness',
    email: 'dana@example.test',
    ...over,
  });

  it('answers 401 without credentials', async () => {
    expect((await request(app).get(`/api/parties?matterId=${matterId}`)).status).toBe(401);
  });

  it('adds, lists and removes a party', async () => {
    const created = await request(app).post('/api/parties').set(admin).send(party({ phone: '555-0100' }));
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ matterId, name: 'Dana Whitfield', role: 'witness', phone: '555-0100' });

    const listed = await request(app).get(`/api/parties?matterId=${matterId}`).set(admin);
    expect(listed.body.map((p: { id: string }) => p.id)).toEqual([created.body.id]);

    expect((await request(app).delete(`/api/parties/${created.body.id}`).set(admin)).status).toBe(204);
    expect((await request(app).get(`/api/parties?matterId=${matterId}`).set(admin)).body).toEqual([]);
    expect((await request(app).delete(`/api/parties/${created.body.id}`).set(admin)).status).toBe(404);
  });

  it('rejects invalid input', async () => {
    const res = await request(app).post('/api/parties').set(admin).send(party({ email: 'nope' }));
    expect(res.status).toBe(400);
    expect((await request(app).get('/api/parties').set(admin)).status).toBe(400);
  });

  it('keeps parties inside their tenant', async () => {
    const created = await request(app).post('/api/parties').set(admin).send(party());
    const otherTenant = await createTenant();
    const other = authHeaders(await createMember(otherTenant, 'admin'), otherTenant);
    expect((await request(app).get(`/api/parties?matterId=${matterId}`).set(other)).body).toEqual([]);
    expect((await request(app).post('/api/parties').set(other).send(party())).status).toBe(404);
    expect((await request(app).delete(`/api/parties/${created.body.id}`).set(other)).status).toBe(404);
    expect((await request(app).delete(`/api/parties/${randomUUID()}`).set(admin)).status).toBe(404);
  });
});
