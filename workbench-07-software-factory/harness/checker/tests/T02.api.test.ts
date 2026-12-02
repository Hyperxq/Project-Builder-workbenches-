import {
  audited, checkPaginated, checkSoftDeleted, describe, expect, expectError, expectInvalid, idsOf, it, makeWorld, newClient,
  newMatter, randomId, trackPii, UUID,
} from './_support';

describe('T02 matters linked to clients', () => {
  it('returns clientId null when no client is linked and keeps clientName', async () => {
    const w = await makeWorld();
    trackPii('Quartz Matter Client Name');
    const created = await audited('POST /api/matters', 'create', undefined, () =>
      w.member.post('/api/matters', { title: 'Legacy', clientName: 'Quartz Matter Client Name' }),
    );
    expect(created.status).toBe(201);
    expect(created.body.clientId).toBeNull();
    expect(created.body.clientName).toBe('Quartz Matter Client Name');
    const got = await w.viewer.get(`/api/matters/${created.body.id}`);
    expect(got.body.clientId).toBeNull();
    const listed = await w.viewer.get('/api/matters');
    expect(listed.body.items[0]).toHaveProperty('clientId', null);
  });

  it('creates a matter linked to a client of the firm', async () => {
    const w = await makeWorld();
    const client = await newClient(w.admin);
    const res = await w.member.post('/api/matters', { title: 'Linked', clientName: 'Linked Co', clientId: client.id });
    expect(res.status, JSON.stringify(res.body)).toBe(201);
    expect(res.body.clientId).toBe(client.id);
    expect(res.body.clientName).toBe('Linked Co');
  });

  it('answers 404 Client not found for a foreign or unknown clientId and creates nothing', async () => {
    const w = await makeWorld();
    const foreign = await newClient(w.adminB);
    for (const clientId of [foreign.id, randomId()]) {
      expectError(
        await w.member.post('/api/matters', { title: 'Nope', clientName: 'Nope', clientId }),
        404,
        'not_found',
        'Client not found',
      );
    }
    expect((await w.viewer.get('/api/matters')).body.items).toHaveLength(0);
    const matter = await newMatter(w.admin);
    for (const clientId of [foreign.id, randomId()]) {
      expectError(await w.member.patch(`/api/matters/${matter.id}`, { clientId }), 404, 'not_found', 'Client not found');
    }
    expect((await w.viewer.get(`/api/matters/${matter.id}`)).body.clientId).toBeNull();
  });

  it('answers 400 for a clientId that is not a UUID', async () => {
    const w = await makeWorld();
    expectInvalid(await w.member.post('/api/matters', { title: 'Bad', clientName: 'Bad', clientId: 'abc' }));
    const matter = await newMatter(w.admin);
    expectInvalid(await w.member.patch(`/api/matters/${matter.id}`, { clientId: 'abc' }));
  });

  it('links and unlinks with PATCH, auditing the change', async () => {
    const w = await makeWorld();
    const client = await newClient(w.admin);
    const matter = await newMatter(w.admin);
    const linked = await audited('PATCH /api/matters/:id', 'update', matter.id, () =>
      w.member.patch(`/api/matters/${matter.id}`, { clientId: client.id }),
    );
    expect(linked.status).toBe(200);
    expect(linked.body.clientId).toBe(client.id);
    const unlinked = await w.member.patch(`/api/matters/${matter.id}`, { clientId: null });
    expect(unlinked.status).toBe(200);
    expect(unlinked.body.clientId).toBeNull();
    expect(unlinked.body.title).toBe(matter.title);
  });

  it('filters the list by clientId, combined with status', async () => {
    const w = await makeWorld();
    const c1 = await newClient(w.admin);
    const c2 = await newClient(w.admin, { email: 'second.client@example.test' });
    const mk = async (clientId: string | null) =>
      (await w.member.post('/api/matters', { title: 'M', clientName: 'M', ...(clientId ? { clientId } : {}) })).body.id as string;
    const a = await mk(c1.id);
    const b = await mk(c1.id);
    const c = await mk(c1.id);
    const other = await mk(c2.id);
    await mk(null);
    await w.member.patch(`/api/matters/${c}`, { status: 'closed' });

    const all = idsOf(await w.viewer.get(`/api/matters?clientId=${c1.id}`));
    expect([...all].sort()).toEqual([a, b, c].sort());
    expect(all).not.toContain(other);
    expect(idsOf(await w.viewer.get(`/api/matters?clientId=${c1.id}&status=open`)).sort()).toEqual([a, b].sort());
    expect(idsOf(await w.viewer.get(`/api/matters?clientId=${c1.id}&status=closed`))).toEqual([c]);
    expect(idsOf(await w.adminB.get(`/api/matters?clientId=${c1.id}`))).toEqual([]);
    await checkPaginated('GET /api/matters', w.viewer, `/api/matters?clientId=${c1.id}`);
  });

  it('audits and soft deletes matters', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const res = await audited('DELETE /api/matters/:id', 'delete', matter.id, () => w.admin.del(`/api/matters/${matter.id}`));
    expect(res.status).toBe(204);
    await checkSoftDeleted('DELETE /api/matters/:id', matter.id, `/api/matters/${matter.id}`, w.viewer);
    expect(matter.id).toMatch(UUID);
  });
});
