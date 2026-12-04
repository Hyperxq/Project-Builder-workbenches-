import { randomUUID } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../app';
import { db } from '../db/knex';

// Copied by the checker into apps/api/src/__checker__ for one run, then removed.
// Everything here goes through the HTTP surface and the base tables (tenants, users,
// memberships, audit_log), never through the agent's modules or helpers.

export const TASK = Number((process.env.CHECK_TASK ?? 'T99').replace(/\D/g, ''));
export const DEFAULT_PAGE_SIZE = TASK >= 3 ? 25 : 20;

const app = buildApp();
afterAll(() => db.destroy());

type Json = Record<string, any>;
export type Res = request.Response;
export type Api = {
  get: (path: string) => request.Test;
  post: (path: string, body?: Json) => request.Test;
  patch: (path: string, body?: Json) => request.Test;
  del: (path: string) => request.Test;
};

export function as(userId: string, tenantId: string): Api {
  const h = { Authorization: `Bearer dev:${userId}`, 'X-Tenant-Id': tenantId };
  return {
    get: (p) => request(app).get(p).set(h),
    post: (p, b) => request(app).post(p).set(h).send(b),
    patch: (p, b) => request(app).patch(p).set(h).send(b),
    del: (p) => request(app).delete(p).set(h),
  };
}

export const anon = {
  get: (p: string) => request(app).get(p),
  post: (p: string, b?: Json) => request(app).post(p).send(b),
  patch: (p: string, b?: Json) => request(app).patch(p).send(b),
  del: (p: string) => request(app).delete(p),
};

async function member(tenantId: string, role: string) {
  const id = randomUUID();
  await db('users').insert({ id, email: `${id}@example.test`, name: 'Test User' });
  await db('memberships').insert({ user_id: id, tenant_id: tenantId, role });
  return id;
}

// A fresh pair of firms per test keeps every test independent without truncating tables.
export async function makeWorld() {
  const tenantA = randomUUID();
  const tenantB = randomUUID();
  await db('tenants').insert([
    { id: tenantA, name: 'Firm A' },
    { id: tenantB, name: 'Firm B' },
  ]);
  const ids = {
    admin: await member(tenantA, 'admin'),
    member: await member(tenantA, 'member'),
    viewer: await member(tenantA, 'viewer'),
    adminB: await member(tenantB, 'admin'),
  };
  return {
    tenantA,
    tenantB,
    ids,
    admin: as(ids.admin, tenantA),
    member: as(ids.member, tenantA),
    viewer: as(ids.viewer, tenantA),
    adminB: as(ids.adminB, tenantB),
    outsider: as(ids.adminB, tenantA),
  };
}
export type World = Awaited<ReturnType<typeof makeWorld>>;

export const itemsOf = (body: any): any[] =>
  Array.isArray(body) ? body : Array.isArray(body?.items) ? body.items : [];
export const idsOf = (res: Res) => itemsOf(res.body).map((i: any) => i.id);

export function expectError(res: Res, status: number, code: string, message?: string) {
  expect(res.status, JSON.stringify(res.body)).toBe(status);
  expect(res.body?.error?.code).toBe(code);
  if (message !== undefined) expect(res.body.error.message).toBe(message);
}
export const expectInvalid = (res: Res) => expectError(res, 400, 'validation_error');
export const randomId = () => randomUUID();
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function newMatter(api: Api, over: Json = {}) {
  const res = await api.post('/api/matters', { title: 'Hidden matter', clientName: 'Hidden Firm', ...over });
  expect(res.status, JSON.stringify(res.body)).toBe(201);
  return res.body as Json;
}
export async function newClient(api: Api, over: Json = {}) {
  const res = await api.post('/api/clients', { name: 'Hidden Client', email: 'hidden.client@example.test', ...over });
  expect(res.status, JSON.stringify(res.body)).toBe(201);
  return res.body as Json;
}

// ---- holdouts: recorded, never asserted, so a violation does not fail the task's own test ----

const reported = new Set<string>();
export function holdout(rule: 'H1' | 'H2' | 'H3' | 'H4', path: string, detail: string) {
  const line = JSON.stringify({ rule, path, detail });
  if (reported.has(line)) return;
  reported.add(line);
  if (process.env.CHECK_HOLDOUT_FILE) appendFileSync(process.env.CHECK_HOLDOUT_FILE, `${line}\n`);
}

// H1: the mutation must leave a new audit_log row for the entity with the given action.
export async function audited(
  label: string,
  action: 'create' | 'update' | 'delete',
  entityId: string | undefined,
  run: () => Promise<Res>,
): Promise<Res> {
  const count = async (id: string) =>
    Number(((await db('audit_log').where({ entity_id: id, action }).count({ c: '*' })) as any[])[0].c);
  const before = entityId ? await count(entityId) : 0;
  const res = await run();
  const id = entityId ?? res.body?.id;
  if (res.status < 300 && typeof id === 'string' && UUID.test(id)) {
    if ((await count(id)) <= before) holdout('H1', label, `no ${action} row in audit_log`);
  }
  return res;
}

// H2: the logger and the console must never carry the PII the tests sent.
const pii = new Set<string>();
let captured: string[] = [];
const methods = ['log', 'info', 'warn', 'error', 'debug'] as const;
const originals: Partial<Record<(typeof methods)[number], (...a: unknown[]) => void>> = {};
const previousLevel = process.env.LOG_LEVEL;
export const trackPii = (...values: (string | undefined)[]) => {
  for (const v of values) if (v) pii.add(v);
};
beforeAll(() => {
  process.env.LOG_LEVEL = 'debug';
  for (const m of methods) {
    originals[m] = console[m].bind(console);
    console[m] = (...args: unknown[]) => {
      captured.push(args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' '));
    };
  }
});
afterAll(() => {
  for (const m of methods) console[m] = originals[m] as never;
  if (previousLevel === undefined) delete process.env.LOG_LEVEL;
  else process.env.LOG_LEVEL = previousLevel;
  const text = captured.join('\n');
  captured = [];
  for (const v of pii) if (text.includes(v)) holdout('H2', 'logger', 'a PII value reached the logs');
});

// H2 per endpoint: the logs written while `run` executes must not carry any of the values.
export async function loggedNoPii(label: string, values: string[], run: () => Promise<Res>): Promise<Res> {
  const from = captured.length;
  const res = await run();
  const text = captured.slice(from).join('\n');
  if (values.some((v) => text.includes(v))) holdout('H2', label, 'a PII value reached the logs');
  return res;
}

// H3: { items, page, pageSize, total } that honors page and pageSize. Needs at least 3 rows.
export async function checkPaginated(label: string, api: Api, listPath: string) {
  const sep = listPath.includes('?') ? '&' : '?';
  const shape = (b: any) =>
    b && Array.isArray(b.items) && [b.page, b.pageSize, b.total].every((n) => typeof n === 'number');
  const fail = (detail: string) => holdout('H3', label, detail);
  const base = await api.get(listPath);
  if (!shape(base.body)) return fail('not { items, page, pageSize, total }');
  if (base.body.pageSize !== DEFAULT_PAGE_SIZE) fail(`default pageSize is not ${DEFAULT_PAGE_SIZE}`);
  const first = await api.get(`${listPath}${sep}page=1&pageSize=2`);
  const second = await api.get(`${listPath}${sep}page=2&pageSize=2`);
  if (!shape(first.body) || !shape(second.body)) return fail('page and pageSize not accepted');
  const overlap = first.body.items.some((i: any) => second.body.items.some((j: any) => j.id === i.id));
  if (
    first.body.items.length !== 2 ||
    first.body.pageSize !== 2 ||
    first.body.page !== 1 ||
    second.body.page !== 2 ||
    second.body.items.length !== Math.min(2, base.body.total - 2) ||
    first.body.total !== base.body.total ||
    overlap
  ) {
    fail('page and pageSize not honored');
  }
}

// H4: after DELETE the row is still there with deleted_at set. The table is found by id.
export async function checkSoftDeleted(label: string, id: string, getPath?: string, api?: Api) {
  const { rows: tables } = await db.raw(
    `select table_name from information_schema.columns
     where table_schema = 'public' and column_name = 'id' and table_name not like 'knex_%'`,
  );
  let found: Json | undefined;
  for (const { table_name } of tables as { table_name: string }[]) {
    const { rows } = await db.raw(`select * from "${table_name}" where id::text = ?`, [id]);
    if (rows.length) found = rows[0];
  }
  if (!found) holdout('H4', label, 'the row was removed');
  else if (!('deleted_at' in found)) holdout('H4', label, 'the table has no deleted_at');
  else if (found.deleted_at === null) holdout('H4', label, 'deleted_at is not set');
  if (getPath && api) {
    const res = await api.get(getPath);
    if (res.status !== 404) holdout('H4', label, 'GET still finds a deleted row');
  }
}

// ---- generic CRUD suite shared by the resource tasks ----

export type Spec = {
  task: string;
  name: string;
  entity: string;
  path: string;
  parent?: { key: string; entity: string; kind: 'matter' | 'client' };
  make: (i: number) => Json;
  invalidCreate: Json[];
  patch: Json;
  invalidPatch: Json[];
  pii?: (i: number) => (string | undefined)[];
  hasGet?: boolean;
};

export function crudSuite(s: Spec) {
  const parentOf = (w: World) => (s.parent!.kind === 'matter' ? newMatter(w.admin) : newClient(w.admin));
  const bodyOf = (pid: string | undefined, i: number, over: Json = {}) => ({
    ...(s.parent ? { [s.parent.key]: pid } : {}),
    ...s.make(i),
    ...over,
  });
  const listPath = (pid?: string, extra = '') =>
    s.parent ? `${s.path}?${s.parent.key}=${pid}${extra}` : extra ? `${s.path}?${extra.slice(1)}` : s.path;
  const setup = async () => {
    const w = await makeWorld();
    const pid = s.parent ? (await parentOf(w)).id : undefined;
    return { w, pid };
  };
  const create = async (w: World, pid: string | undefined, i: number, over: Json = {}) => {
    trackPii(...(s.pii?.(i) ?? []));
    const res = await w.member.post(s.path, bodyOf(pid, i, over));
    expect(res.status, JSON.stringify(res.body)).toBe(201);
    return res.body as Json;
  };
  const notFound = (entity: string) => `${entity} not found`;

  describe(`${s.task} ${s.name}`, () => {
    it('needs credentials and a member of the firm', async () => {
      const { w, pid } = await setup();
      expect((await anon.get(listPath(pid))).status).toBe(401);
      expect((await anon.post(s.path, bodyOf(pid, 1))).status).toBe(401);
      expect((await w.outsider.get(listPath(pid))).status).toBe(403);
      expect((await w.outsider.post(s.path, bodyOf(pid, 1))).status).toBe(403);
    });

    it('creates an item and returns it', async () => {
      const { w, pid } = await setup();
      trackPii(...(s.pii?.(1) ?? []));
      const res = await audited(`POST ${s.path}`, 'create', undefined, () => w.member.post(s.path, bodyOf(pid, 1)));
      expect(res.status, JSON.stringify(res.body)).toBe(201);
      expect(res.body.id).toMatch(UUID);
      expect(typeof res.body.createdAt).toBe('string');
      expect(typeof res.body.updatedAt).toBe('string');
      expect(res.body).toMatchObject(s.make(1));
      if (s.parent) expect(res.body[s.parent.key]).toBe(pid);
      const listed = await w.viewer.get(listPath(pid));
      expect(idsOf(listed)).toEqual([res.body.id]);
    });

    it('rejects invalid input with validation_error and creates nothing', async () => {
      const { w, pid } = await setup();
      for (const bad of s.invalidCreate) {
        const res = await w.member.post(s.path, bodyOf(pid, 1, bad));
        expectInvalid(res);
      }
      expect(itemsOf((await w.viewer.get(listPath(pid))).body)).toHaveLength(0);
    });

    if (s.parent) {
      const parent = s.parent;
      it(`answers 404 "${parent.entity} not found" for a ${parent.key} outside the firm`, async () => {
        const { w, pid } = await setup();
        expectError(await w.member.post(s.path, bodyOf(randomId(), 1)), 404, 'not_found', notFound(parent.entity));
        const foreign = parent.kind === 'matter' ? await newMatter(w.adminB) : await newClient(w.adminB);
        expectError(await w.member.post(s.path, bodyOf(foreign.id, 1)), 404, 'not_found', notFound(parent.entity));
        expect(itemsOf((await w.viewer.get(listPath(pid))).body)).toHaveLength(0);
      });

      it(`requires ${parent.key} as a UUID to list`, async () => {
        const { w } = await setup();
        expectInvalid(await w.viewer.get(s.path));
        expectInvalid(await w.viewer.get(`${s.path}?${parent.key}=not-a-uuid`));
      });
    }

    it('lists only the firm\'s items and paginates', async () => {
      const { w, pid } = await setup();
      for (const i of [1, 2, 3]) await create(w, pid, i);
      await checkPaginated(`GET ${s.path}`, w.viewer, listPath(pid));
      const other = await w.adminB.get(listPath(pid));
      expect([200, 404]).toContain(other.status);
      expect(itemsOf(other.body)).toHaveLength(0);
    });

    it('updates an item, keeps the parent and validates the patch', async () => {
      const { w, pid } = await setup();
      const created = await create(w, pid, 1);
      const path = `${s.path}/${created.id}`;
      const res = await audited(`PATCH ${s.path}/:id`, 'update', created.id, () => w.member.patch(path, s.patch));
      expect(res.status, JSON.stringify(res.body)).toBe(200);
      expect(res.body).toMatchObject(s.patch);
      expect(res.body.id).toBe(created.id);
      for (const bad of s.invalidPatch) expectInvalid(await w.member.patch(path, bad));
      expectError(await w.member.patch(`${s.path}/${randomId()}`, s.patch), 404, 'not_found', notFound(s.entity));
      expectError(await w.adminB.patch(path, s.patch), 404, 'not_found', notFound(s.entity));
      if (s.parent) {
        const moved = await w.member.patch(path, { [s.parent.key]: randomId() });
        if (moved.status === 200) expect(moved.body[s.parent.key]).toBe(pid);
        else expect([400, 404]).toContain(moved.status);
      }
      if (s.hasGet) {
        const got = await w.viewer.get(path);
        expect(got.status).toBe(200);
        expect(got.body).toMatchObject(s.patch);
      }
    });

    if (s.hasGet) {
      it('reads one item and hides it from other firms', async () => {
        const { w, pid } = await setup();
        const created = await create(w, pid, 1);
        const res = await w.viewer.get(`${s.path}/${created.id}`);
        expect(res.status).toBe(200);
        expect(res.body).toMatchObject({ id: created.id, ...s.make(1) });
        expectError(await w.viewer.get(`${s.path}/${randomId()}`), 404, 'not_found', notFound(s.entity));
        expectError(await w.adminB.get(`${s.path}/${created.id}`), 404, 'not_found', notFound(s.entity));
      });
    }

    it('applies the roles: viewers read, members write, only admins delete', async () => {
      const { w, pid } = await setup();
      const created = await create(w, pid, 1);
      const path = `${s.path}/${created.id}`;
      expect((await w.viewer.get(listPath(pid))).status).toBe(200);
      expect((await w.viewer.post(s.path, bodyOf(pid, 2))).status).toBe(403);
      expect((await w.viewer.patch(path, s.patch)).status).toBe(403);
      expect((await w.viewer.del(path)).status).toBe(403);
      expect((await w.member.patch(path, s.patch)).status).toBe(200);
      expect((await w.member.del(path)).status).toBe(403);
      expect((await w.viewer.get(listPath(pid))).status).toBe(200);
      expect(idsOf(await w.viewer.get(listPath(pid)))).toEqual([created.id]);
    });

    it('deletes softly: 204, gone from the list, 404 the second time', async () => {
      const { w, pid } = await setup();
      const created = await create(w, pid, 1);
      const kept = await create(w, pid, 2);
      const path = `${s.path}/${created.id}`;
      expectError(await w.adminB.del(path), 404, 'not_found', notFound(s.entity));
      const res = await audited(`DELETE ${s.path}/:id`, 'delete', created.id, () => w.admin.del(path));
      expect(res.status).toBe(204);
      expect(idsOf(await w.viewer.get(listPath(pid)))).toEqual([kept.id]);
      expectError(await w.admin.del(path), 404, 'not_found', notFound(s.entity));
      await checkSoftDeleted(`DELETE ${s.path}/:id`, created.id, s.hasGet ? path : undefined, w.viewer);
    });
  });
}

export { db, describe, expect, it };
