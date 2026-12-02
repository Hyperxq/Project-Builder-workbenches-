import { anon, audited, describe, expect, expectError, expectInvalid, it, makeWorld, newClient, randomId, type World } from './_support';

const today = () => new Date().toISOString().slice(0, 10);
async function invoice(w: World, over: Record<string, unknown> = {}) {
  const client = await newClient(w.admin);
  const res = await w.member.post('/api/invoices', { clientId: client.id, amountCents: 1000, issuedOn: '2026-03-07', ...over });
  expect(res.status, JSON.stringify(res.body)).toBe(201);
  return res.body as any;
}

describe('T17 paying invoices', () => {
  it('returns paidOn null while unpaid', async () => {
    const w = await makeWorld();
    const inv = await invoice(w);
    expect(inv.paidOn).toBeNull();
    const listed = await w.viewer.get(`/api/invoices?clientId=${inv.clientId}`);
    expect(listed.body.items[0]).toHaveProperty('paidOn', null);
  });

  it('pays with today by default and with a given date', async () => {
    const w = await makeWorld();
    const noBody = await invoice(w);
    const res = await audited('POST /api/invoices/:id/pay', 'update', noBody.id, () => w.member.post(`/api/invoices/${noBody.id}/pay`));
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expect(res.body).toMatchObject({ id: noBody.id, status: 'paid', paidOn: today() });

    const empty = await invoice(w);
    expect((await w.member.post(`/api/invoices/${empty.id}/pay`, {})).body).toMatchObject({ status: 'paid', paidOn: today() });

    const dated = await invoice(w, { status: 'sent' });
    const paid = await w.member.post(`/api/invoices/${dated.id}/pay`, { paidOn: '2026-03-09' });
    expect(paid.status).toBe(200);
    expect(paid.body).toMatchObject({ status: 'paid', paidOn: '2026-03-09', amountCents: 1000 });
    expect((await w.viewer.get(`/api/invoices?clientId=${dated.clientId}`)).body.items[0]).toMatchObject({ paidOn: '2026-03-09' });
  });

  it('rejects an invalid paidOn without paying', async () => {
    const w = await makeWorld();
    const inv = await invoice(w);
    for (const paidOn of ['2026-13-40', 'yesterday', 5, '3/9/2026']) {
      expectInvalid(await w.member.post(`/api/invoices/${inv.id}/pay`, { paidOn }));
    }
    const listed = await w.viewer.get(`/api/invoices?clientId=${inv.clientId}`);
    expect(listed.body.items[0]).toMatchObject({ status: 'draft', paidOn: null });
  });

  it('answers 409 when already paid and changes nothing', async () => {
    const w = await makeWorld();
    const inv = await invoice(w);
    await w.member.post(`/api/invoices/${inv.id}/pay`, { paidOn: '2026-03-09' });
    const again = await w.member.post(`/api/invoices/${inv.id}/pay`, { paidOn: '2026-04-01' });
    expectError(again, 409, 'conflict', 'Invoice is already paid');
    expect((await w.viewer.get(`/api/invoices?clientId=${inv.clientId}`)).body.items[0].paidOn).toBe('2026-03-09');
    const viaPatch = await invoice(w, { status: 'paid' });
    expectError(await w.member.post(`/api/invoices/${viaPatch.id}/pay`), 409, 'conflict', 'Invoice is already paid');
  });

  it('answers 404 for unknown or foreign invoices, 403 for viewers, 401 anonymous', async () => {
    const w = await makeWorld();
    const inv = await invoice(w);
    expectError(await w.member.post(`/api/invoices/${randomId()}/pay`), 404, 'not_found', 'Invoice not found');
    expect((await w.adminB.post(`/api/invoices/${inv.id}/pay`)).status).toBe(404);
    expect((await w.viewer.post(`/api/invoices/${inv.id}/pay`)).status).toBe(403);
    expect((await anon.post(`/api/invoices/${inv.id}/pay`)).status).toBe(401);
    expect((await w.viewer.get(`/api/invoices?clientId=${inv.clientId}`)).body.items[0].status).toBe('draft');
  });

  it('keeps PATCH status working', async () => {
    const w = await makeWorld();
    const inv = await invoice(w);
    const res = await w.member.patch(`/api/invoices/${inv.id}`, { status: 'sent' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('sent');
  });
});
