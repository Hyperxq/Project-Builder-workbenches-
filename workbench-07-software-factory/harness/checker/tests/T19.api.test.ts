import {
  anon, db, describe, expect, expectError, expectInvalid, holdout, it, itemsOf, makeWorld, trackPii, type World,
} from './_support';

const post = (w: World, csv: unknown) => w.member.post('/api/clients/import', { csv } as never);
const names = async (w: World) =>
  itemsOf((await w.viewer.get('/api/clients?pageSize=100')).body).map((c: any) => c.name as string);
const total = async (w: World) => ((await w.viewer.get('/api/clients?pageSize=1')).body.total as number) ?? 0;

describe('T19 clients import', () => {
  it('imports valid rows, in any column order, and reports the rejected ones', async () => {
    const w = await makeWorld();
    trackPii('Quartz Imported One', 'quartz.one@pii-example.test', 'Quartz Imported Two', 'quartz.two@pii-example.test');
    const csv = [
      'email,name,phone',
      'quartz.one@pii-example.test,Quartz Imported One,+1 555 0100',
      'not-an-email,Bad Email,',
      ',Empty Email,123',
      'quartz.two@pii-example.test,Quartz Imported Two,',
      'bad.name@example.test,,',
      `phone.long@example.test,Long Phone,${'9'.repeat(51)}`,
      'name.and.email@example.test,  ,',
      'only@example.test',
      'too@example.test,Too Many,1,extra',
    ].join('\n');
    const res = await post(w, csv);
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expect(res.body).toEqual({
      created: 2,
      rejected: [
        { row: 3, reason: 'Invalid email' },
        { row: 4, reason: 'Invalid email' },
        { row: 6, reason: 'Invalid name' },
        { row: 7, reason: 'Invalid phone' },
        { row: 8, reason: 'Invalid name' },
        { row: 9, reason: 'Wrong number of columns' },
        { row: 10, reason: 'Wrong number of columns' },
      ],
    });
    expect((await names(w)).sort()).toEqual(['Quartz Imported One', 'Quartz Imported Two']);
    const listed = itemsOf((await w.viewer.get('/api/clients?pageSize=100')).body);
    const one = listed.find((c: any) => c.name === 'Quartz Imported One');
    const two = listed.find((c: any) => c.name === 'Quartz Imported Two');
    expect(one).toMatchObject({ email: 'quartz.one@pii-example.test', phone: '+1 555 0100' });
    expect(two.phone).toBeNull();
    expect((await w.adminB.get('/api/clients')).body.items).toHaveLength(0);
  });

  it('audits every imported client', async () => {
    const w = await makeWorld();
    const res = await post(w, 'name,email\nAudit One,a1@example.test\nAudit Two,a2@example.test');
    expect(res.body.created).toBe(2);
    const ids = itemsOf((await w.viewer.get('/api/clients?pageSize=100')).body).map((c: any) => c.id as string);
    expect(ids).toHaveLength(2);
    for (const id of ids) {
      const rows = (await db('audit_log').where({ entity_id: id, action: 'create' }).count({ c: '*' })) as any[];
      if (Number(rows[0].c) < 1) holdout('H1', 'POST /api/clients/import', 'an imported client has no create row in audit_log');
    }
  });

  it('handles quotes, line breaks inside cells, CRLF, a BOM and blank lines', async () => {
    const w = await makeWorld();
    const csv =
      '﻿ name , email \r\n' +
      '"Doe, Jane",jane@example.test\r\n' +
      '\r\n' +
      '"He said ""hi""","quoted@example.test"\r\n' +
      '"Multi\nline",multi@example.test\r\n' +
      'broken,notanemail\r\n';
    const res = await post(w, csv);
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expect(res.body).toEqual({ created: 3, rejected: [{ row: 7, reason: 'Invalid email' }] });
    expect((await names(w)).sort()).toEqual(['Doe, Jane', 'He said "hi"', 'Multi\nline']);
  });

  it('numbers rows by the line where they start, counting blank lines', async () => {
    const w = await makeWorld();
    const res = await post(w, 'name,email\n\nbad,x\n"a\nb",ok@example.test\nworse,y\n');
    expect(res.body).toEqual({
      created: 1,
      rejected: [
        { row: 3, reason: 'Invalid email' },
        { row: 6, reason: 'Invalid email' },
      ],
    });
  });

  it('rejects a header without name and email and creates nothing', async () => {
    const w = await makeWorld();
    for (const csv of ['name,phone\nA,1', 'email\na@example.test', 'Name,Email\nA,a@example.test', 'foo,bar\n1,2']) {
      const res = await post(w, csv);
      expectError(res, 400, 'validation_error', 'CSV header must include name and email');
    }
    expect(await total(w)).toBe(0);
  });

  it('accepts 1000 rows and rejects 1001 with nothing created', async () => {
    const w = await makeWorld();
    const rows = (n: number) => ['name,email', ...Array.from({ length: n }, (_, i) => `Bulk ${i},bulk${i}@example.test`)].join('\n');
    expectInvalid(await post(w, rows(1001)));
    expect(await total(w)).toBe(0);
    const ok = await post(w, rows(1000));
    expect(ok.status).toBe(200);
    expect(ok.body).toEqual({ created: 1000, rejected: [] });
    expect(await total(w)).toBe(1000);
  });

  it('validates the body', async () => {
    const w = await makeWorld();
    for (const body of [undefined, '', 5, null]) expectInvalid(await post(w, body));
    expectInvalid(await w.member.post('/api/clients/import', {}));
    expect(await total(w)).toBe(0);
  });

  it('needs the permission to create clients', async () => {
    const w = await makeWorld();
    const csv = 'name,email\nA,a@example.test';
    expect((await w.viewer.post('/api/clients/import', { csv })).status).toBe(403);
    expect((await anon.post('/api/clients/import', { csv })).status).toBe(401);
    expect((await w.outsider.post('/api/clients/import', { csv })).status).toBe(403);
    expect((await w.admin.post('/api/clients/import', { csv })).status).toBe(200);
    expect(await total(w)).toBe(1);
  });
});
