import { crudSuite, describe, expect, expectInvalid, idsOf, it, makeWorld, trackPii } from './_support';

const long = (n: number, tail = '') => 'x'.repeat(n - tail.length) + tail;

crudSuite({
  task: 'T01',
  name: 'clients',
  entity: 'Client',
  path: '/api/clients',
  hasGet: true,
  make: (i) => ({
    name: `Quartz Pii Client ${i}`,
    email: `quartz.pii.client${i}@pii-example.test`,
    phone: `+1-555-0${i}42`,
  }),
  pii: (i) => [`Quartz Pii Client ${i}`, `quartz.pii.client${i}@pii-example.test`, `+1-555-0${i}42`],
  invalidCreate: [
    { name: '' },
    { name: '   ' },
    { name: undefined },
    { name: long(201) },
    { email: 'not-an-email' },
    { email: undefined },
    { email: `${'a'.repeat(200)}@example.test` },
    { phone: '' },
    { phone: '   ' },
    { phone: long(51) },
  ],
  patch: { name: 'Renamed Quartz Client', phone: null },
  invalidPatch: [{}, { name: '' }, { email: 'nope' }, { phone: long(51) }],
});

describe('T01 clients details', () => {
  it('stores a missing phone as null and accepts the limits', async () => {
    const w = await makeWorld();
    const created = await w.member.post('/api/clients', { name: 'Quartz No Phone', email: 'quartz.nophone@pii-example.test' });
    expect(created.status).toBe(201);
    expect(created.body.phone).toBeNull();
    trackPii('Quartz No Phone', 'quartz.nophone@pii-example.test');
    const edge = await w.member.post('/api/clients', {
      name: long(200),
      email: `${'a'.repeat(187)}@example.test`,
      phone: long(50),
    });
    expect(edge.status, JSON.stringify(edge.body)).toBe(201);
  });

  it('lists newest first', async () => {
    const w = await makeWorld();
    const ids: string[] = [];
    for (const i of [1, 2, 3]) {
      const res = await w.member.post('/api/clients', { name: `Order ${i}`, email: `order${i}@example.test` });
      ids.push(res.body.id);
    }
    expect(idsOf(await w.viewer.get('/api/clients'))).toEqual([...ids].reverse());
  });

  it('clears the phone with null and requires at least one field', async () => {
    const w = await makeWorld();
    const created = await w.member.post('/api/clients', { name: 'Clear Me', email: 'clear@example.test', phone: '123' });
    const cleared = await w.member.patch(`/api/clients/${created.body.id}`, { phone: null });
    expect(cleared.status).toBe(200);
    expect(cleared.body.phone).toBeNull();
    expectInvalid(await w.member.patch(`/api/clients/${created.body.id}`, {}));
  });
});
