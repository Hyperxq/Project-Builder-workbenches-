import { anon, audited, describe, expect, expectError, it, makeWorld, newMatter, randomId } from './_support';

describe('T05 closing a matter', () => {
  it('returns closedAt null while open', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    expect(matter.closedAt).toBeNull();
    expect((await w.viewer.get(`/api/matters/${matter.id}`)).body.closedAt).toBeNull();
    expect((await w.viewer.get('/api/matters')).body.items[0]).toHaveProperty('closedAt', null);
  });

  it('closes a matter: status closed and closedAt now', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const before = Date.now();
    const res = await audited('POST /api/matters/:id/close', 'update', matter.id, () =>
      w.member.post(`/api/matters/${matter.id}/close`),
    );
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expect(res.body).toMatchObject({ id: matter.id, status: 'closed', title: matter.title });
    const closedAt = Date.parse(res.body.closedAt);
    expect(Number.isNaN(closedAt)).toBe(false);
    expect(Math.abs(closedAt - before)).toBeLessThan(60_000);
    const got = await w.viewer.get(`/api/matters/${matter.id}`);
    expect(got.body).toMatchObject({ status: 'closed', closedAt: res.body.closedAt });
  });

  it('answers 409 when the matter is already closed and changes nothing', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const first = await w.member.post(`/api/matters/${matter.id}/close`);
    const second = await w.member.post(`/api/matters/${matter.id}/close`);
    expectError(second, 409, 'conflict', 'Matter is already closed');
    expect(second.body).toEqual({ error: { code: 'conflict', message: 'Matter is already closed' } });
    expect((await w.viewer.get(`/api/matters/${matter.id}`)).body.closedAt).toBe(first.body.closedAt);
  });

  it('answers 404 for an unknown or foreign matter, 403 for viewers, 401 without credentials', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    expect((await w.member.post(`/api/matters/${randomId()}/close`)).status).toBe(404);
    expect((await w.adminB.post(`/api/matters/${matter.id}/close`)).status).toBe(404);
    expect((await w.viewer.post(`/api/matters/${matter.id}/close`)).status).toBe(403);
    expect((await anon.post(`/api/matters/${matter.id}/close`)).status).toBe(401);
    expect((await w.viewer.get(`/api/matters/${matter.id}`)).body.status).toBe('open');
  });

  it('keeps PATCH status working', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const closed = await w.member.patch(`/api/matters/${matter.id}`, { status: 'closed' });
    expect(closed.status).toBe(200);
    expect(closed.body.status).toBe('closed');
    const reopened = await w.member.patch(`/api/matters/${matter.id}`, { status: 'open' });
    expect(reopened.status).toBe(200);
    expect(reopened.body.status).toBe('open');
  });
});
