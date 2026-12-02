import { sampleInput, type Field, type Model } from './model.ts'

const itemZod = (field: Field) => {
  const base = { string: 'z.string()', text: 'z.string()', integer: 'z.number().int()', date: 'z.iso.date()', boolean: 'z.boolean()', uuid: 'z.uuid()' }[field.type]
  return field.optional ? `${base}.nullable()` : base
}

const inputZod = (field: Field) => {
  const base = {
    string: 'z.string().trim().min(1).max(200)',
    text: 'z.string().trim().min(1).max(10000)',
    integer: 'z.number().int()',
    date: 'z.iso.date()',
    boolean: 'z.boolean()',
    uuid: 'z.uuid()',
  }[field.type]
  return field.optional ? `${base}.nullish()` : base
}

const updateZod = (field: Field) => (field.optional ? inputZod(field).replace('.nullish()', '.nullable()') : inputZod(field))

export function contract(m: Model) {
  const lines = (render: (field: Field) => string) => m.fields.map((f) => `  ${f.name}: ${render(f)},`).join('\n')
  return `import { z } from 'zod';
import { PaginationQuerySchema, paginated } from './common';

export const ${m.pascal}Schema = z.object({
  id: z.uuid(),
${lines(itemZod)}
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type ${m.pascal} = z.infer<typeof ${m.pascal}Schema>;

export const Create${m.pascal}Input = z.object({
${lines(inputZod)}
});
export type Create${m.pascal}Input = z.infer<typeof Create${m.pascal}Input>;

export const Update${m.pascal}Input = z
  .object({
${m.fields.map((f) => `    ${f.name}: ${updateZod(f)},`).join('\n')}
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0, 'At least one field is required');
export type Update${m.pascal}Input = z.infer<typeof Update${m.pascal}Input>;

export const ${m.pascal}ListQuery = PaginationQuerySchema${
    m.parent ? `.extend({\n  ${m.parent}Id: z.uuid().optional(),\n})` : ''
  };
export type ${m.pascal}ListQuery = z.infer<typeof ${m.pascal}ListQuery>;

export const ${m.pascal}PageSchema = paginated(${m.pascal}Schema);

export const ${m.pascal}IdParam = z.object({ id: z.uuid() });
`
}

const columnKnex = (field: Field) => {
  const base = { string: `t.text('${field.column}')`, text: `t.text('${field.column}')`, integer: `t.integer('${field.column}')`, date: `t.date('${field.column}')`, boolean: `t.boolean('${field.column}')`, uuid: `t.uuid('${field.column}')` }[field.type]
  return `${base}${field.optional ? '.nullable()' : '.notNullable()'};`
}

export function migration(m: Model) {
  const parentColumn = m.parent ? `\n    t.index(['tenant_id', '${m.parent.replace(/([A-Z])/g, '_$1').toLowerCase()}_id']);` : ''
  return `import type { Knex } from 'knex';

export async function up(db: Knex) {
  await db.schema.createTable('${m.table}', (t) => {
    t.uuid('id').primary().defaultTo(db.raw('gen_random_uuid()'));
    t.uuid('tenant_id').notNullable().references('tenants.id');
${m.fields.map((f) => `    ${columnKnex(f)}`).join('\n')}
    t.timestamp('created_at', { useTz: true }).notNullable().defaultTo(db.fn.now());
    t.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(db.fn.now());
    t.timestamp('deleted_at', { useTz: true }).nullable();
    t.index(['tenant_id', 'created_at']);${parentColumn}
  });
}

export async function down(db: Knex) {
  await db.schema.dropTable('${m.table}');
}
`
}

const rowType = (field: Field) => {
  const base = { string: 'string', text: 'string', integer: 'number', date: 'Date', boolean: 'boolean', uuid: 'string' }[field.type]
  return field.optional ? `${base} | null` : base
}

const toItemField = (field: Field) => {
  if (field.type !== 'date') return `row.${field.column}`
  return field.optional ? `row.${field.column} === null ? null : toDateString(row.${field.column})` : `toDateString(row.${field.column})`
}

export function repository(m: Model) {
  const hasDate = m.fields.some((f) => f.type === 'date')
  const insertColumns = m.fields
    .map((f) => `      ${f.column}: ${f.optional ? `input.${f.name} ?? null` : `input.${f.name}`},`)
    .join('\n')
  const patchColumns = m.fields
    .map((f) => `      ...(patch.${f.name} !== undefined && { ${f.column}: patch.${f.name} }),`)
    .join('\n')
  const filterType = m.parent ? `Pick<${m.pascal}ListQuery, '${m.parent}Id'>` : ''
  const parentColumn = m.parent ? m.fields[0]!.column : ''
  const listQuery = m.parent ? `, ${m.pascal}ListQuery` : ''
  return `import type { ${m.pascal}, Create${m.pascal}Input${listQuery}, Update${m.pascal}Input } from '@base/contracts';
import { scoped, type Executor } from '../../db/tenant-scope';
import type { PageParams } from '../../http/pagination';

const TABLE = '${m.table}';

type ${m.pascal}Row = {
  id: string;
${m.fields.map((f) => `  ${f.column}: ${rowType(f)};`).join('\n')}
  created_at: Date;
  updated_at: Date;
};
${
  hasDate
    ? `
// pg parses DATE columns into a local-midnight Date, so the local parts round-trip.
const toDateString = (date: Date) =>
  \`\${date.getFullYear()}-\${String(date.getMonth() + 1).padStart(2, '0')}-\${String(date.getDate()).padStart(2, '0')}\`;
`
    : ''
}
const to${m.pascal} = (row: ${m.pascal}Row): ${m.pascal} => ({
  id: row.id,
${m.fields.map((f) => `  ${f.name}: ${toItemField(f)},`).join('\n')}
  createdAt: row.created_at.toISOString(),
  updatedAt: row.updated_at.toISOString(),
});

export async function list(
  db: Executor,
  tenantId: string,
${m.parent ? `  filter: ${filterType},\n` : ''}  page: PageParams,
) {
  const base = () => {
    const query = scoped(db, TABLE, tenantId);
${m.parent ? `    return filter.${m.parent}Id ? query.where('${parentColumn}', filter.${m.parent}Id) : query;` : '    return query;'}
  };
  const counted = (await base().count({ count: '*' })) as unknown as { count: string }[];
  const count = counted[0]?.count ?? '0';
  const rows = (await base()
    .orderBy([
      { column: 'created_at', order: 'desc' },
      { column: 'id', order: 'asc' },
    ])
    .limit(page.pageSize)
    .offset(page.offset)) as ${m.pascal}Row[];
  return { items: rows.map(to${m.pascal}), total: Number(count) };
}

export async function findById(db: Executor, tenantId: string, id: string) {
  const row = (await scoped(db, TABLE, tenantId).where('id', id).first()) as ${m.pascal}Row | undefined;
  return row ? to${m.pascal}(row) : undefined;
}

export async function insert(db: Executor, tenantId: string, input: Create${m.pascal}Input) {
  const [row] = (await db(TABLE)
    .insert({
      tenant_id: tenantId,
${insertColumns}
    })
    .returning('*')) as ${m.pascal}Row[];
  return to${m.pascal}(row!);
}

export async function update(db: Executor, tenantId: string, id: string, patch: Update${m.pascal}Input) {
  const [row] = (await scoped(db, TABLE, tenantId)
    .where('id', id)
    .update({
${patchColumns}
      updated_at: db.fn.now(),
    })
    .returning('*')) as ${m.pascal}Row[];
  return row ? to${m.pascal}(row) : undefined;
}

export async function softDelete(db: Executor, tenantId: string, id: string) {
  const affected = await scoped(db, TABLE, tenantId)
    .where('id', id)
    .update({ deleted_at: db.fn.now(), updated_at: db.fn.now() });
  return affected > 0;
}
`
}

export function service(m: Model) {
  const file = `${m.kebabPlural}.repository`
  return `import type { Create${m.pascal}Input, ${m.pascal}ListQuery, Update${m.pascal}Input } from '@base/contracts';
import { recordAudit } from '../../audit/audit-log';
import { db } from '../../db/knex';
import { notFound } from '../../http/errors';
import { parsePagination, toPage } from '../../http/pagination';
import { logger } from '../../logging/logger';
import * as repository from './${file}';

export type Actor = { tenantId: string; actorId: string };

export async function list${m.pascalPlural}(tenantId: string, query: ${m.pascal}ListQuery) {
  const page = parsePagination(query);
  const { items, total } = await repository.list(db, tenantId, ${m.parent ? `{ ${m.parent}Id: query.${m.parent}Id }, ` : ''}page);
  return toPage(items, total, page);
}

export async function get${m.pascal}(tenantId: string, id: string) {
  const ${m.name} = await repository.findById(db, tenantId, id);
  if (!${m.name}) throw notFound('${m.label}');
  return ${m.name};
}

export function create${m.pascal}(actor: Actor, input: Create${m.pascal}Input) {
  return db.transaction(async (trx) => {
    const ${m.name} = await repository.insert(trx, actor.tenantId, input);
    await recordAudit(trx, { ...actor, action: 'create', entity: '${m.name}', entityId: ${m.name}.id });
    logger.info('${m.name}_created', { ${m.name}Id: ${m.name}.id });
    return ${m.name};
  });
}

export function update${m.pascal}(actor: Actor, id: string, input: Update${m.pascal}Input) {
  return db.transaction(async (trx) => {
    const ${m.name} = await repository.update(trx, actor.tenantId, id, input);
    if (!${m.name}) throw notFound('${m.label}');
    await recordAudit(trx, { ...actor, action: 'update', entity: '${m.name}', entityId: id });
    return ${m.name};
  });
}

export function delete${m.pascal}(actor: Actor, id: string) {
  return db.transaction(async (trx) => {
    const deleted = await repository.softDelete(trx, actor.tenantId, id);
    if (!deleted) throw notFound('${m.label}');
    await recordAudit(trx, { ...actor, action: 'delete', entity: '${m.name}', entityId: id });
  });
}
`
}

export function routes(m: Model) {
  const router = `${m.plural}Router`
  const access = (verb: string) => `requireAuth, requireAccess('${m.kebabPlural}:${verb}')`
  return `import { Create${m.pascal}Input, ${m.pascal}IdParam, ${m.pascal}ListQuery, Update${m.pascal}Input } from '@base/contracts';
import { Router } from 'express';
import { requireAccess } from '../../auth/require-access';
import { requireAuth } from '../../auth/require-auth';
import * as service from './${m.kebabPlural}.service';

export const ${router} = Router();

const actor = (req: Express.Request) => ({ tenantId: req.tenantId!, actorId: req.user!.id });

${router}.get('/', ${access('read')}, async (req, res) => {
  const query = ${m.pascal}ListQuery.parse(req.query);
  res.json(await service.list${m.pascalPlural}(req.tenantId!, query));
});

${router}.get('/:id', ${access('read')}, async (req, res) => {
  res.json(await service.get${m.pascal}(req.tenantId!, ${m.pascal}IdParam.parse(req.params).id));
});

${router}.post('/', ${access('create')}, async (req, res) => {
  const input = Create${m.pascal}Input.parse(req.body);
  res.status(201).json(await service.create${m.pascal}(actor(req), input));
});

${router}.patch('/:id', ${access('update')}, async (req, res) => {
  const input = Update${m.pascal}Input.parse(req.body);
  res.json(await service.update${m.pascal}(actor(req), ${m.pascal}IdParam.parse(req.params).id, input));
});

${router}.delete('/:id', ${access('delete')}, async (req, res) => {
  await service.delete${m.pascal}(actor(req), ${m.pascal}IdParam.parse(req.params).id);
  res.status(204).end();
});
`
}

export function repositoryTest(m: Model) {
  const a = sampleInput(m, 'A')
  const b = sampleInput(m, 'B')
  const display = m.display.name
  return `import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../db/knex';
import { createTenant, resetDb } from '../../test/helpers';
import * as repository from './${m.kebabPlural}.repository';

const page = { page: 1, pageSize: 10, offset: 0 };

describe('${m.plural} repository', () => {
  let tenantId: string;
  let otherTenantId: string;

  beforeEach(async () => {
    await resetDb();
    tenantId = await createTenant('A');
    otherTenantId = await createTenant('B');
  });

  it('inserts and finds a ${m.label.toLowerCase()} inside its tenant', async () => {
    const ${m.name} = await repository.insert(db, tenantId, ${a});
    expect(await repository.findById(db, tenantId, ${m.name}.id)).toEqual(${m.name});
  });

  it('never returns another tenant ${m.labelPlural.toLowerCase()}', async () => {
    const ${m.name} = await repository.insert(db, otherTenantId, ${b});
    expect(await repository.findById(db, tenantId, ${m.name}.id)).toBeUndefined();
    const result = await repository.list(db, tenantId, ${m.parent ? '{}, ' : ''}page);
    expect(result).toEqual({ items: [], total: 0 });
  });

  it('paginates and counts the full set', async () => {
    for (let i = 0; i < 3; i++) {
      await repository.insert(db, tenantId, ${a});
    }
    const result = await repository.list(db, tenantId, ${m.parent ? '{}, ' : ''}{ page: 2, pageSize: 2, offset: 2 });
    expect(result.items).toHaveLength(1);
    expect(result.total).toBe(3);
  });
${
  m.parent
    ? `
  it('filters by ${m.parent}', async () => {
    const ${m.name} = await repository.insert(db, tenantId, ${sampleInput(m, 'A', { [`${m.parent}Id`]: 'randomUUID()' })});
    await repository.insert(db, tenantId, ${b});
    const result = await repository.list(db, tenantId, { ${m.parent}Id: ${m.name}.${m.parent}Id }, page);
    expect(result.items.map((item) => item.id)).toEqual([${m.name}.id]);
  });
`
    : ''
}
  it('updates a ${m.label.toLowerCase()}', async () => {
    const ${m.name} = await repository.insert(db, tenantId, ${a});
    const updated = await repository.update(db, tenantId, ${m.name}.id, { ${display}: 'Changed' });
    expect(updated?.${display}).toBe('Changed');
  });

  it('soft deletes: the row stays but disappears from reads', async () => {
    const ${m.name} = await repository.insert(db, tenantId, ${a});
    expect(await repository.softDelete(db, tenantId, ${m.name}.id)).toBe(true);
    expect(await repository.findById(db, tenantId, ${m.name}.id)).toBeUndefined();
    const row = await db('${m.table}').where({ id: ${m.name}.id }).first();
    expect(row.deleted_at).not.toBeNull();
  });

  it('does not update or delete across tenants', async () => {
    const ${m.name} = await repository.insert(db, otherTenantId, ${a});
    expect(await repository.update(db, tenantId, ${m.name}.id, { ${display}: 'Z' })).toBeUndefined();
    expect(await repository.softDelete(db, tenantId, randomUUID())).toBe(false);
    expect(await repository.softDelete(db, tenantId, ${m.name}.id)).toBe(false);
  });
});
`
}

export function serviceTest(m: Model) {
  const a = sampleInput(m, 'A')
  const display = m.display.name
  return `import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../db/knex';
import { createMember, createTenant, resetDb } from '../../test/helpers';
import * as service from './${m.kebabPlural}.service';

describe('${m.plural} service', () => {
  let actor: { tenantId: string; actorId: string };

  beforeEach(async () => {
    await resetDb();
    const tenantId = await createTenant();
    actor = { tenantId, actorId: await createMember(tenantId) };
  });

  it('creates a ${m.label.toLowerCase()} and one audit row', async () => {
    const ${m.name} = await service.create${m.pascal}(actor, ${a});
    const audit = await db('audit_log').where({ entity_id: ${m.name}.id });
    expect(audit).toHaveLength(1);
    expect(audit[0]).toMatchObject({ action: 'create', entity: '${m.name}', actor_id: actor.actorId });
  });

  it('updates a ${m.label.toLowerCase()} and audits it', async () => {
    const ${m.name} = await service.create${m.pascal}(actor, ${a});
    const updated = await service.update${m.pascal}(actor, ${m.name}.id, { ${display}: 'Changed' });
    expect(updated.${display}).toBe('Changed');
    expect(await db('audit_log').where({ action: 'update', entity_id: ${m.name}.id })).toHaveLength(1);
  });

  it('deletes softly and audits it', async () => {
    const ${m.name} = await service.create${m.pascal}(actor, ${a});
    await service.delete${m.pascal}(actor, ${m.name}.id);
    await expect(service.get${m.pascal}(actor.tenantId, ${m.name}.id)).rejects.toMatchObject({ status: 404 });
    expect(await db('${m.table}').where({ id: ${m.name}.id }).whereNotNull('deleted_at')).toHaveLength(1);
    expect(await db('audit_log').where({ action: 'delete', entity_id: ${m.name}.id })).toHaveLength(1);
  });

  it('rolls back everything when the audit write fails', async () => {
    await expect(service.create${m.pascal}({ ...actor, actorId: randomUUID() }, ${a})).rejects.toThrow();
    expect(await db('${m.table}')).toHaveLength(0);
  });

  it('lists a page with totals', async () => {
    await service.create${m.pascal}(actor, ${a});
    await service.create${m.pascal}(actor, ${a});
    const result = await service.list${m.pascalPlural}(actor.tenantId, { page: 1, pageSize: 1 });
    expect(result).toMatchObject({ page: 1, pageSize: 1, total: 2 });
    expect(result.items).toHaveLength(1);
  });

  it('reports not found for unknown ids', async () => {
    await expect(service.update${m.pascal}(actor, randomUUID(), { ${display}: 'Z' })).rejects.toMatchObject({
      status: 404,
    });
  });
});
`
}

export function routesTest(m: Model) {
  const a = sampleInput(m, 'A')
  const display = m.display.name
  const url = `/api/${m.kebabPlural}`
  return `import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../app';
import { db } from '../../db/knex';
import { authHeaders, createMember, createTenant, resetDb } from '../../test/helpers';

const app = buildApp();

describe('${m.plural} routes', () => {
  let tenantId: string;
  let admin: Record<string, string>;
  let viewer: Record<string, string>;

  beforeEach(async () => {
    await resetDb();
    tenantId = await createTenant();
    admin = authHeaders(await createMember(tenantId, 'admin'), tenantId);
    viewer = authHeaders(await createMember(tenantId, 'viewer'), tenantId);
  });

  it('answers 401 without credentials', async () => {
    const res = await request(app).get('${url}');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('unauthenticated');
  });

  it('answers 403 when the user has no membership in the tenant', async () => {
    const stranger = authHeaders(randomUUID(), tenantId);
    expect((await request(app).get('${url}').set(stranger)).status).toBe(403);
  });

  it('lets a viewer read but not create', async () => {
    expect((await request(app).get('${url}').set(viewer)).status).toBe(200);
    const res = await request(app).post('${url}').set(viewer).send(${a});
    expect(res.status).toBe(403);
  });

  it('creates, reads, updates and deletes a ${m.label.toLowerCase()}', async () => {
    const created = await request(app).post('${url}').set(admin).send(${a});
    expect(created.status).toBe(201);
    const id = created.body.id;

    expect((await request(app).get(\`${url}/\${id}\`).set(admin)).body.${display}).toBe('A');
    const patched = await request(app).patch(\`${url}/\${id}\`).set(admin).send({ ${display}: 'Changed' });
    expect(patched.body.${display}).toBe('Changed');
    expect((await request(app).delete(\`${url}/\${id}\`).set(admin)).status).toBe(204);
    expect((await request(app).get(\`${url}/\${id}\`).set(admin)).status).toBe(404);
    expect(await db('audit_log').count({ count: '*' }).first()).toMatchObject({ count: '3' });
  });

  it('paginates lists', async () => {
    for (let i = 0; i < 3; i++) {
      await request(app).post('${url}').set(admin).send(${a});
    }
    const res = await request(app).get('${url}?page=2&pageSize=2').set(admin);
    expect(res.body).toMatchObject({ page: 2, pageSize: 2, total: 3 });
    expect(res.body.items).toHaveLength(1);
  });

  it('rejects invalid input with the error envelope', async () => {
    const res = await request(app).post('${url}').set(admin).send({});
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('validation_error');
    expect((await request(app).get('${url}?pageSize=1000').set(admin)).status).toBe(400);
  });

  it('hides ${m.labelPlural.toLowerCase()} of other tenants', async () => {
    const otherTenant = await createTenant();
    const other = authHeaders(await createMember(otherTenant, 'admin'), otherTenant);
    const created = await request(app).post('${url}').set(other).send(${a});
    expect((await request(app).get(\`${url}/\${created.body.id}\`).set(admin)).status).toBe(404);
    expect((await request(app).get('${url}').set(admin)).body.total).toBe(0);
  });
});
`
}
