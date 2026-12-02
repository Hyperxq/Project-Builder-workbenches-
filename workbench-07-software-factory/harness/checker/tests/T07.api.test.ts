import { crudSuite, describe, expect, idsOf, it, makeWorld, newMatter } from './_support';

crudSuite({
  task: 'T07',
  name: 'time entries',
  entity: 'TimeEntry',
  path: '/api/time-entries',
  parent: { key: 'matterId', entity: 'Matter', kind: 'matter' },
  make: (i) => ({ minutes: 10 * i, description: `Work item ${i}`, workedOn: `2026-03-0${i}` }),
  invalidCreate: [
    { minutes: 0 },
    { minutes: 1441 },
    { minutes: 1.5 },
    { minutes: '30' },
    { minutes: -5 },
    { minutes: undefined },
    { description: '' },
    { description: '   ' },
    { description: undefined },
    { description: 'x'.repeat(501) },
    { workedOn: undefined },
    { workedOn: '2026-13-40' },
    { workedOn: '3/7/2026' },
  ],
  patch: { minutes: 90, description: 'Revised work', workedOn: '2026-04-02' },
  invalidPatch: [{}, { minutes: 0 }, { minutes: 1.5 }, { description: '' }, { workedOn: 'x' }],
});

describe('T07 time entries details', () => {
  it('accepts the minute limits and the 500 character description', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const base = { matterId: matter.id, workedOn: '2026-03-07' };
    for (const minutes of [1, 1440]) {
      const res = await w.member.post('/api/time-entries', { ...base, minutes, description: 'edge' });
      expect(res.status, JSON.stringify(res.body)).toBe(201);
      expect(res.body.minutes).toBe(minutes);
    }
    const long = await w.member.post('/api/time-entries', { ...base, minutes: 5, description: 'x'.repeat(500) });
    expect(long.status).toBe(201);
  });

  it('lists the latest workedOn first, ties with the last created first', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const mk = async (workedOn: string) =>
      (await w.member.post('/api/time-entries', { matterId: matter.id, minutes: 10, description: workedOn, workedOn })).body.id as string;
    const mid = await mk('2026-03-01');
    const tieFirst = await mk('2026-03-05');
    const tieLast = await mk('2026-03-05');
    const old = await mk('2026-02-20');
    const res = await w.viewer.get(`/api/time-entries?matterId=${matter.id}&pageSize=100`);
    expect(idsOf(res)).toEqual([tieLast, tieFirst, mid, old]);
    expect(res.body.items[0]).toMatchObject({ workedOn: '2026-03-05', matterId: matter.id });
  });
});
