import { crudSuite, describe, expect, idsOf, it, makeWorld, newClient } from './_support';

crudSuite({
  task: 'T14',
  name: 'contacts',
  entity: 'Contact',
  path: '/api/contacts',
  parent: { key: 'clientId', entity: 'Client', kind: 'client' },
  make: (i) => ({ name: `Quartz Pii Contact ${i}`, role: 'Counsel', email: `quartz.pii.contact${i}@pii-example.test` }),
  pii: (i) => [`Quartz Pii Contact ${i}`, `quartz.pii.contact${i}@pii-example.test`],
  invalidCreate: [
    { name: '' },
    { name: '   ' },
    { name: undefined },
    { name: 'x'.repeat(201) },
    { role: '' },
    { role: '   ' },
    { role: undefined },
    { role: 'x'.repeat(101) },
    { email: 'bad' },
    { email: undefined },
    { email: `${'a'.repeat(200)}@example.test` },
  ],
  patch: { name: 'Renamed Contact', role: 'Partner', email: 'renamed.contact@example.test' },
  invalidPatch: [{}, { name: '' }, { role: '' }, { email: 'bad' }],
});

describe('T14 contacts details', () => {
  it('lists newest first', async () => {
    const w = await makeWorld();
    const client = await newClient(w.admin);
    const ids: string[] = [];
    for (const i of [1, 2, 3]) {
      const res = await w.member.post('/api/contacts', { clientId: client.id, name: `C${i}`, role: 'Counsel', email: `c${i}@example.test` });
      ids.push(res.body.id);
    }
    expect(idsOf(await w.viewer.get(`/api/contacts?clientId=${client.id}&pageSize=100`))).toEqual([...ids].reverse());
    const other = await newClient(w.admin, { email: 'other.client@example.test' });
    expect(idsOf(await w.viewer.get(`/api/contacts?clientId=${other.id}`))).toEqual([]);
  });
});
