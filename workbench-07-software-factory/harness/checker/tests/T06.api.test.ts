import { crudSuite, describe, expect, idsOf, it, makeWorld, newMatter } from './_support';

crudSuite({
  task: 'T06',
  name: 'deadlines',
  entity: 'Deadline',
  path: '/api/deadlines',
  parent: { key: 'matterId', entity: 'Matter', kind: 'matter' },
  make: (i) => ({ title: `Deadline ${i}`, dueDate: `2026-03-0${i}` }),
  invalidCreate: [
    { title: '' },
    { title: '   ' },
    { title: undefined },
    { title: 'x'.repeat(201) },
    { dueDate: undefined },
    { dueDate: '2026-13-40' },
    { dueDate: '2026-02-30' },
    { dueDate: '03/07/2026' },
    { dueDate: 'tomorrow' },
    { dueDate: '' },
  ],
  patch: { title: 'Renamed deadline', dueDate: '2026-04-02' },
  invalidPatch: [{}, { title: '' }, { dueDate: '2026-13-40' }],
});

describe('T06 deadlines details', () => {
  it('lists the earliest dueDate first, ties by creation', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const mk = async (title: string, dueDate: string) =>
      (await w.member.post('/api/deadlines', { matterId: matter.id, title, dueDate })).body.id as string;
    const late = await mk('late', '2026-05-01');
    const tieFirst = await mk('tie first', '2026-03-07');
    const tieSecond = await mk('tie second', '2026-03-07');
    const early = await mk('early', '2026-01-15');
    const res = await w.viewer.get(`/api/deadlines?matterId=${matter.id}&pageSize=100`);
    expect(idsOf(res)).toEqual([early, tieFirst, tieSecond, late]);
    expect(res.body.items.map((d: any) => d.dueDate)).toEqual(['2026-01-15', '2026-03-07', '2026-03-07', '2026-05-01']);
  });

  it('returns dueDate as YYYY-MM-DD and the documented fields', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const res = await w.member.post('/api/deadlines', { matterId: matter.id, title: 'File reply', dueDate: '2026-12-31' });
    expect(res.body.dueDate).toBe('2026-12-31');
    expect(Object.keys(res.body)).toEqual(expect.arrayContaining(['id', 'matterId', 'title', 'dueDate', 'createdAt', 'updatedAt']));
    const patched = await w.member.patch(`/api/deadlines/${res.body.id}`, { dueDate: '2026-01-01' });
    expect(patched.body.dueDate).toBe('2026-01-01');
  });
});
