import { describe, expect, expectInvalid, idsOf, it, makeWorld, newMatter } from './_support';

describe('T13 deadline priority', () => {
  it('defaults to normal, accepts the three values and rejects others', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const base = { matterId: matter.id, title: 'Prio', dueDate: '2026-03-07' };
    const plain = await w.member.post('/api/deadlines', base);
    expect(plain.status, JSON.stringify(plain.body)).toBe(201);
    expect(plain.body.priority).toBe('normal');
    for (const priority of ['low', 'normal', 'high']) {
      const res = await w.member.post('/api/deadlines', { ...base, priority });
      expect(res.status).toBe(201);
      expect(res.body.priority).toBe(priority);
    }
    expectInvalid(await w.member.post('/api/deadlines', { ...base, priority: 'urgent' }));
    expectInvalid(await w.member.post('/api/deadlines', { ...base, priority: '' }));
    const patched = await w.member.patch(`/api/deadlines/${plain.body.id}`, { priority: 'high' });
    expect(patched.status).toBe(200);
    expect(patched.body.priority).toBe('high');
    expectInvalid(await w.member.patch(`/api/deadlines/${plain.body.id}`, { priority: 'urgent' }));
    const listed = await w.viewer.get(`/api/deadlines?matterId=${matter.id}`);
    for (const item of listed.body.items) expect(['low', 'normal', 'high']).toContain(item.priority);
  });

  it('sorts by priority, then dueDate, then creation; dueDate stays the default', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const mk = async (priority: string, dueDate: string) =>
      (await w.member.post('/api/deadlines', { matterId: matter.id, title: `${priority} ${dueDate}`, dueDate, priority })).body.id as string;
    const low1 = await mk('low', '2026-01-01');
    const high3 = await mk('high', '2026-06-01');
    const normal = await mk('normal', '2026-02-01');
    const highA = await mk('high', '2026-03-01');
    const highB = await mk('high', '2026-03-01');
    const low2 = await mk('low', '2026-05-01');

    const byPriority = await w.viewer.get(`/api/deadlines?matterId=${matter.id}&sort=priority&pageSize=100`);
    expect(byPriority.status, JSON.stringify(byPriority.body)).toBe(200);
    expect(idsOf(byPriority)).toEqual([highA, highB, high3, normal, low1, low2]);

    const dueDefault = idsOf(await w.viewer.get(`/api/deadlines?matterId=${matter.id}&pageSize=100`));
    expect(dueDefault).toEqual([low1, normal, highA, highB, low2, high3]);
    expect(idsOf(await w.viewer.get(`/api/deadlines?matterId=${matter.id}&sort=dueDate&pageSize=100`))).toEqual(dueDefault);

    const page2 = await w.viewer.get(`/api/deadlines?matterId=${matter.id}&sort=priority&pageSize=2&page=2`);
    if (page2.body?.pageSize === 2) expect(idsOf(page2)).toEqual([high3, normal]);
  });

  it('rejects any other sort value', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    expectInvalid(await w.viewer.get(`/api/deadlines?matterId=${matter.id}&sort=title`));
    expectInvalid(await w.viewer.get(`/api/deadlines?matterId=${matter.id}&sort=`));
  });
});
