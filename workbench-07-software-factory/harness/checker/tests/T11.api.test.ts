import { crudSuite, describe, expect, expectInvalid, idsOf, it, makeWorld, newClient } from './_support';

crudSuite({
  task: 'T11',
  name: 'invoices',
  entity: 'Invoice',
  path: '/api/invoices',
  parent: { key: 'clientId', entity: 'Client', kind: 'client' },
  make: (i) => ({ amountCents: 1000 * i, issuedOn: `2026-04-1${i}`, status: 'sent' }),
  invalidCreate: [
    { amountCents: 0 },
    { amountCents: 12.5 },
    { amountCents: 1_000_000_001 },
    { amountCents: '100' },
    { amountCents: undefined },
    { issuedOn: undefined },
    { issuedOn: '2026-13-40' },
    { issuedOn: '4/15/2026' },
    { status: 'void' },
  ],
  patch: { amountCents: 999, issuedOn: '2026-05-02', status: 'paid' },
  invalidPatch: [{}, { amountCents: 0 }, { amountCents: 12.5 }, { status: 'void' }, { issuedOn: 'x' }],
});

describe('T11 invoices details', () => {
  it('defaults the status to draft and accepts the amount limits', async () => {
    const w = await makeWorld();
    const client = await newClient(w.admin);
    const draft = await w.member.post('/api/invoices', { clientId: client.id, amountCents: 1, issuedOn: '2026-04-15' });
    expect(draft.status, JSON.stringify(draft.body)).toBe(201);
    expect(draft.body).toMatchObject({ status: 'draft', amountCents: 1, issuedOn: '2026-04-15', clientId: client.id });
    const max = await w.member.post('/api/invoices', {
      clientId: client.id,
      amountCents: 1_000_000_000,
      issuedOn: '2026-04-15',
    });
    expect(max.status).toBe(201);
    for (const status of ['draft', 'sent', 'paid']) {
      const res = await w.member.post('/api/invoices', { clientId: client.id, amountCents: 5, issuedOn: '2026-04-15', status });
      expect(res.body.status).toBe(status);
    }
    expectInvalid(await w.member.post('/api/invoices', { clientId: client.id, amountCents: 5, issuedOn: '2026-04-15', status: 'void' }));
  });

  it('lists the latest issuedOn first, ties with the last created first', async () => {
    const w = await makeWorld();
    const client = await newClient(w.admin);
    const mk = async (issuedOn: string) =>
      (await w.member.post('/api/invoices', { clientId: client.id, amountCents: 100, issuedOn })).body.id as string;
    const first = await mk('2026-04-15');
    const newest = await mk('2026-05-01');
    const tieLast = await mk('2026-04-15');
    const res = await w.viewer.get(`/api/invoices?clientId=${client.id}&pageSize=100`);
    expect(idsOf(res)).toEqual([newest, tieLast, first]);
  });
});
