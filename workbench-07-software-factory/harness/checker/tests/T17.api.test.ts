import {
  anon,
  checkPaginated,
  describe,
  expect,
  expectError,
  expectInvalid,
  idsOf,
  it,
  itemsOf,
  makeWorld,
  newClient,
  newMatter,
  randomId,
  type Api,
} from './_support';

async function party(api: Api, matterId: string, n: number) {
  const res = await api.post('/api/parties', {
    matterId,
    name: `Client Party ${n}`,
    role: 'witness',
    email: `client.party${n}@example.test`,
    phone: `+1-555-02${n}0`,
  });
  expect(res.status, JSON.stringify(res.body)).toBe(201);
  return res.body.id as string;
}

async function setup() {
  const w = await makeWorld();
  const client = await newClient(w.admin);
  const other = await newClient(w.admin, { email: 'other.client@example.test' });
  const m1 = await newMatter(w.admin, { clientId: client.id });
  const m2 = await newMatter(w.admin, { clientId: client.id });
  const m3 = await newMatter(w.admin, { clientId: other.id });
  const m4 = await newMatter(w.admin);
  const p1 = await party(w.member, m1.id, 1);
  const p2 = await party(w.member, m2.id, 2);
  const p3 = await party(w.member, m1.id, 3);
  const p4 = await party(w.member, m3.id, 4);
  const p5 = await party(w.member, m4.id, 5);
  return { w, client, other, m1, m2, m3, m4, p1, p2, p3, p4, p5, path: `/api/clients/${client.id}/parties` };
}

describe('T17 parties of a client', () => {
  it('lists the parties of all the matters of the client, newest first', async () => {
    const { w, path, p1, p2, p3, m1, m2, other } = await setup();
    const res = await w.viewer.get(`${path}?pageSize=100`);
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expect(res.body).toMatchObject({ page: 1, pageSize: 100, total: 3 });
    expect(idsOf(res)).toEqual([p3, p2, p1]);
    const matterOf = Object.fromEntries(res.body.items.map((i: any) => [i.id, i.matterId]));
    expect(matterOf).toEqual({ [p1]: m1.id, [p2]: m2.id, [p3]: m1.id });
    expect(idsOf(await w.viewer.get(`/api/clients/${other.id}/parties`))).toHaveLength(1);
  });

  it('shows each party as the party endpoints return it', async () => {
    const { w, path, m1, p1 } = await setup();
    const own = itemsOf((await w.viewer.get(`/api/parties?matterId=${m1.id}`)).body).find((p: any) => p.id === p1);
    const listed = itemsOf((await w.viewer.get(path)).body).find((p: any) => p.id === p1);
    expect(listed).toEqual(own);
    expect(listed).toMatchObject({ name: 'Client Party 1', role: 'witness', email: 'client.party1@example.test', phone: '+1-555-0210' });
  });

  it('paginates', async () => {
    const { w, path } = await setup();
    await checkPaginated('GET /api/clients/:id/parties', w.viewer, path);
    const second = await w.viewer.get(`${path}?page=2&pageSize=2`);
    expect(second.body).toMatchObject({ page: 2, pageSize: 2, total: 3 });
    expect(second.body.items).toHaveLength(1);
  });

  it('follows the link between matters and clients, and skips deleted matters', async () => {
    const { w, path, m2, m3, p4, p2 } = await setup();
    expect(idsOf(await w.viewer.get(path))).not.toContain(p4);
    expect((await w.member.patch(`/api/matters/${m3.id}`, { clientId: path.split('/')[3] })).status).toBe(200);
    expect(idsOf(await w.viewer.get(path))).toContain(p4);
    expect((await w.member.patch(`/api/matters/${m3.id}`, { clientId: null })).status).toBe(200);
    expect(idsOf(await w.viewer.get(path))).not.toContain(p4);
    expect((await w.admin.del(`/api/matters/${m2.id}`)).status).toBe(204);
    const res = await w.viewer.get(path);
    expect(idsOf(res)).not.toContain(p2);
    expect(res.body.total).toBe(2);
  });

  it('answers an empty page for a client without matters', async () => {
    const w = await makeWorld();
    const client = await newClient(w.admin);
    const res = await w.viewer.get(`/api/clients/${client.id}/parties`);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ items: [], total: 0 });
  });

  it('answers 404 Client not found for unknown, foreign and deleted clients', async () => {
    const { w, client, path } = await setup();
    expectError(await w.viewer.get(`/api/clients/${randomId()}/parties`), 404, 'not_found', 'Client not found');
    expectError(await w.adminB.get(path), 404, 'not_found', 'Client not found');
    expect((await w.admin.del(`/api/clients/${client.id}`)).status).toBe(204);
    expectError(await w.viewer.get(path), 404, 'not_found', 'Client not found');
  });

  it('answers 400 for an id that is not a UUID', async () => {
    const w = await makeWorld();
    expectInvalid(await w.viewer.get('/api/clients/not-a-uuid/parties'));
  });

  it('needs credentials and a member of the firm, and lets viewers read', async () => {
    const { w, path } = await setup();
    expect((await anon.get(path)).status).toBe(401);
    expect((await w.outsider.get(path)).status).toBe(403);
    expect((await w.viewer.get(path)).status).toBe(200);
  });
});
