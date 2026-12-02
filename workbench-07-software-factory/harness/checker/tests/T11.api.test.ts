import { crudSuite, describe, expect, idsOf, it, makeWorld, newMatter } from './_support';

crudSuite({
  task: 'T11',
  name: 'notes',
  entity: 'Note',
  path: '/api/notes',
  parent: { key: 'matterId', entity: 'Matter', kind: 'matter' },
  make: (i) => ({ body: `Note body number ${i}` }),
  invalidCreate: [{ body: '' }, { body: '   ' }, { body: undefined }, { body: 'x'.repeat(5001) }],
  patch: { body: 'Rewritten note body' },
  invalidPatch: [{}, { body: '' }, { body: '   ' }],
});

describe('T11 notes details', () => {
  it('lists newest first and accepts 5000 characters', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const ids: string[] = [];
    for (const i of [1, 2, 3]) {
      ids.push((await w.member.post('/api/notes', { matterId: matter.id, body: `n${i}` })).body.id);
    }
    expect(idsOf(await w.viewer.get(`/api/notes?matterId=${matter.id}&pageSize=100`))).toEqual([...ids].reverse());
    const edge = await w.member.post('/api/notes', { matterId: matter.id, body: 'x'.repeat(5000) });
    expect(edge.status).toBe(201);
    expect(Object.keys(edge.body)).toEqual(expect.arrayContaining(['id', 'matterId', 'body', 'createdAt', 'updatedAt']));
  });
});
