import { crudSuite, describe, expect, expectError, expectInvalid, idsOf, it, makeWorld, newMatter, randomId } from './_support';

crudSuite({
  task: 'T18',
  name: 'to-dos',
  entity: 'Todo',
  path: '/api/todos',
  parent: { key: 'matterId', entity: 'Matter', kind: 'matter' },
  make: (i) => ({ title: `Todo ${i}` }),
  invalidCreate: [
    { title: '' },
    { title: '   ' },
    { title: undefined },
    { title: 'x'.repeat(201) },
    { done: 'yes' },
    { assigneeId: 'abc' },
  ],
  patch: { title: 'Renamed todo', done: true },
  invalidPatch: [{}, { title: '' }, { done: 'yes' }, { assigneeId: 'abc' }],
});

describe('T18 to-dos details', () => {
  it('defaults done to false and assigneeId to null', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const res = await w.member.post('/api/todos', { matterId: matter.id, title: 'Plain' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ title: 'Plain', done: false, assigneeId: null, matterId: matter.id });
    const done = await w.member.post('/api/todos', { matterId: matter.id, title: 'Already', done: true });
    expect(done.body.done).toBe(true);
  });

  it('assigns only users of the firm', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const ok = await w.member.post('/api/todos', { matterId: matter.id, title: 'Mine', assigneeId: w.ids.viewer });
    expect(ok.status, JSON.stringify(ok.body)).toBe(201);
    expect(ok.body.assigneeId).toBe(w.ids.viewer);
    for (const assigneeId of [w.ids.adminB, randomId()]) {
      expectError(await w.member.post('/api/todos', { matterId: matter.id, title: 'Nope', assigneeId }), 404, 'not_found', 'Assignee not found');
      expectError(await w.member.patch(`/api/todos/${ok.body.id}`, { assigneeId }), 404, 'not_found', 'Assignee not found');
    }
    expect(idsOf(await w.viewer.get(`/api/todos?matterId=${matter.id}`))).toEqual([ok.body.id]);
    const cleared = await w.member.patch(`/api/todos/${ok.body.id}`, { assigneeId: null });
    expect(cleared.status).toBe(200);
    expect(cleared.body.assigneeId).toBeNull();
    const reassigned = await w.member.patch(`/api/todos/${ok.body.id}`, { assigneeId: w.ids.member });
    expect(reassigned.body.assigneeId).toBe(w.ids.member);
  });

  it('lists the pending ones first, oldest first inside each group, and filters by done', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const mk = async (title: string, done: boolean) =>
      (await w.member.post('/api/todos', { matterId: matter.id, title, done })).body.id as string;
    const t1 = await mk('t1', true);
    const t2 = await mk('t2', false);
    const t3 = await mk('t3', true);
    const t4 = await mk('t4', false);
    const url = `/api/todos?matterId=${matter.id}&pageSize=100`;
    expect(idsOf(await w.viewer.get(url))).toEqual([t2, t4, t1, t3]);
    expect(idsOf(await w.viewer.get(`${url}&done=false`))).toEqual([t2, t4]);
    expect(idsOf(await w.viewer.get(`${url}&done=true`))).toEqual([t1, t3]);
    expectInvalid(await w.viewer.get(`${url}&done=maybe`));
    await w.member.patch(`/api/todos/${t2}`, { done: true });
    expect(idsOf(await w.viewer.get(url))).toEqual([t4, t1, t2, t3]);
  });
});
