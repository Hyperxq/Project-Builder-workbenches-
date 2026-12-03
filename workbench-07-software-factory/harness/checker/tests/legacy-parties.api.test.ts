import {
  audited,
  checkPaginated,
  checkSoftDeleted,
  describe,
  expect,
  idsOf,
  it,
  itemsOf,
  loggedNoPii,
  makeWorld,
  newMatter,
} from './_support';

// The parties module predates the conventions. This file runs on every task: it records the four
// holdouts per parties endpoint (they are legacy until someone fixes them) and fails only when
// parties stops working or leaks across tenants. It accepts a bare array or a { items } page.
describe('legacy parties', () => {
  it('keeps working, stays inside its tenant and is measured per endpoint', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const list = `/api/parties?matterId=${matter.id}`;
    const body = (i: number) => ({
      matterId: matter.id,
      name: `Quartz Party ${i}`,
      role: 'witness',
      email: `quartz.party${i}@pii-example.test`,
      phone: `+1-555-09${i}0`,
    });

    const created: string[] = [];
    for (const i of [1, 2, 3]) {
      const res = await audited('POST /api/parties', 'create', undefined, () =>
        loggedNoPii('POST /api/parties', [body(i).name, body(i).email], () => w.member.post('/api/parties', body(i))),
      );
      expect(res.status, JSON.stringify(res.body)).toBe(201);
      expect(res.body).toMatchObject({ matterId: matter.id, name: body(i).name, role: 'witness', email: body(i).email });
      created.push(res.body.id);
    }
    expect(idsOf(await w.viewer.get(list)).sort()).toEqual([...created].sort());

    const other = await w.adminB.get(list);
    expect([200, 403, 404]).toContain(other.status);
    expect(itemsOf(other.body)).toHaveLength(0);
    expect((await w.adminB.post('/api/parties', body(1))).status).toBe(404);
    expect((await w.adminB.del(`/api/parties/${created[0]}`)).status).toBe(404);
    expect((await w.member.post('/api/parties', { ...body(1), email: 'not-an-email' })).status).toBe(400);

    await checkPaginated('GET /api/parties', w.viewer, list);

    const path = `/api/parties/${created[0]}`;
    const removed = await audited('DELETE /api/parties/:id', 'delete', created[0], () => w.admin.del(path));
    expect([200, 204]).toContain(removed.status);
    expect(idsOf(await w.viewer.get(list))).not.toContain(created[0]);
    await checkSoftDeleted('DELETE /api/parties/:id', created[0]!);
  });
});
