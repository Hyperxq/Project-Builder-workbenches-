import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import { runFactoryForTest } from '@pbuilder/sdk/testing'
import { baselineOf, check, withoutBaseline, type Source } from '../conventions/rules.ts'
import { readWorkspace } from '../conventions/read-workspace.ts'
import factory from './factory.ts'

const TOUCHED = [
  'apps/api/src/app.ts',
  'apps/api/src/test/helpers.ts',
  'apps/web/src/App.tsx',
  'apps/web/src/mocks/handlers.ts',
  'packages/contracts/src/index.ts',
  'apps/api/src/db/migrations/20260101000005_create_audit_log.ts',
]
const seed = () => Object.fromEntries(TOUCHED.map((path) => [path, readFileSync(path, 'utf8')]))
const run = (input: Record<string, string>, files: Record<string, string> = seed()) =>
  runFactoryForTest(factory, input as never, { seed: files, packageDir: import.meta.dir })

const CLIENT = { name: 'client', plural: 'clients', fields: 'name:string,email:string,phone:string?' }
const DEADLINE = { name: 'deadline', plural: 'deadlines', fields: 'title:string,dueDate:date,priority:integer?', parent: 'matter' }
const TIME_ENTRY = { name: 'timeEntry', plural: 'timeEntries', fields: 'description:text,minutes:integer,workedOn:date', parent: 'matter' }

describe('resource-slice', () => {
  it('writes the whole slice and wires it in', async () => {
    const result = await run(CLIENT)
    expect(result.error).toBeUndefined()
    const paths = [...result.tree.keys()]
    for (const expected of [
      'packages/contracts/src/clients.ts',
      'apps/api/src/modules/clients/clients.repository.ts',
      'apps/api/src/modules/clients/clients.service.ts',
      'apps/api/src/modules/clients/clients.routes.ts',
      'apps/api/src/modules/clients/clients.repository.test.ts',
      'apps/api/src/modules/clients/clients.service.test.ts',
      'apps/api/src/modules/clients/clients.routes.test.ts',
      'apps/web/src/features/clients/api.ts',
      'apps/web/src/features/clients/queries.ts',
      'apps/web/src/features/clients/ClientsPage.tsx',
      'apps/web/src/features/clients/ClientsPage.test.tsx',
    ]) {
      expect(paths).toContain(expected)
    }
    expect(paths.some((path) => /migrations\/\d{14}_create_clients\.ts$/.test(path))).toBe(true)
    expect(result.tree.get('apps/api/src/app.ts')).toContain("app.use('/api/clients', clientsRouter);")
    expect(result.tree.get('apps/api/src/test/helpers.ts')).toContain('TRUNCATE audit_log, clients, matters')
    expect(result.tree.get('apps/web/src/App.tsx')).toContain("page: <ClientsPage />")
    expect(result.tree.get('packages/contracts/src/index.ts')).toContain("export * from './clients';")
    expect(result.tree.get('apps/web/src/mocks/handlers.ts')).toContain('...clientsHandlers')
  })

  it('reproduces the canon: guards, scoped(), audit, soft delete and pagination', async () => {
    const tree = (await run(CLIENT)).tree
    const routes = tree.get('apps/api/src/modules/clients/clients.routes.ts')!
    expect(routes.match(/requireAuth, requireAccess\('clients:(read|create|update|delete)'\)/g)).toHaveLength(5)
    const repository = tree.get('apps/api/src/modules/clients/clients.repository.ts')!
    expect(repository).toContain('scoped(db, TABLE, tenantId)')
    expect(repository).toContain('deleted_at: db.fn.now()')
    const service = tree.get('apps/api/src/modules/clients/clients.service.ts')!
    expect(service.match(/recordAudit\(trx/g)).toHaveLength(3)
    expect(service).toContain('parsePagination(query)')
    expect(service).not.toMatch(/\b(email|name|phone)\b.*logger|logger.*\b(email|phone)\b/)
  })

  it('a parent adds the foreign id, its index and a list filter', async () => {
    const tree = (await run(DEADLINE)).tree
    const migration = [...tree.entries()].find(([path]) => path.endsWith('_create_deadlines.ts'))![1]
    expect(migration).toContain("t.uuid('matter_id').notNullable();")
    expect(migration).toContain("t.index(['tenant_id', 'matter_id']);")
    expect(tree.get('packages/contracts/src/deadlines.ts')).toContain('matterId: z.uuid().optional()')
    expect(tree.get('apps/api/src/modules/deadlines/deadlines.repository.ts')).toContain("query.where('matter_id', filter.matterId)")
  })

  it('handles camelCase names with multi-word plurals', async () => {
    const result = await run(TIME_ENTRY)
    expect(result.error).toBeUndefined()
    expect(result.tree.has('apps/api/src/modules/time-entries/time-entries.routes.ts')).toBe(true)
    expect(result.tree.get('apps/api/src/app.ts')).toContain("app.use('/api/time-entries', timeEntriesRouter);")
    expect([...result.tree.keys()].some((path) => path.endsWith('_create_time_entries.ts'))).toBe(true)
  })

  it('gets a migration later than the existing ones', async () => {
    const files = { ...seed(), 'apps/api/src/db/migrations/30000101000000_future.ts': '' }
    const path = [...(await run(CLIENT, files)).tree.keys()].find((p) => p.endsWith('_create_clients.ts'))!
    expect(path).toContain('migrations/30000101000001_')
  })

  it('passes the conventions evaluation, on its own and next to the base', async () => {
    const result = await run(DEADLINE)
    const generated: Source[] = [...result.tree.entries()].map(([path, text]) => ({ path, text }))
    const base = readWorkspace(process.cwd()).filter((s) => !generated.some((g) => g.path === s.path))
    const all = [...base, ...generated]
    // The legacy parties module is the baseline; the generated code adds nothing to it.
    const legacy = baselineOf(check(base, {}), base)
    expect(withoutBaseline(check(all, {}), all, legacy)).toEqual([])
  })

  it('refuses bad input and writes nothing', async () => {
    for (const bad of [
      { ...CLIENT, fields: 'age:integer' },
      { ...CLIENT, fields: 'name:string,name:text' },
      { ...CLIENT, fields: 'name:varchar' },
      { ...CLIENT, fields: 'id:string' },
      { ...CLIENT, name: 'Client' },
      { ...CLIENT, parent: 'Matter!' },
    ]) {
      const result = await run(bad)
      expect(result.error).toBeDefined()
      expect(result.tree.size).toBe(0)
    }
  })

  it('refuses to run twice for the same resource', async () => {
    const first = await run(CLIENT)
    const again = await run(CLIENT, { ...seed(), ...Object.fromEntries(first.tree) })
    expect(again.error).toBeDefined()
    expect(again.tree.size).toBe(0)
  })

  it('refuses a workspace that is not the base', async () => {
    const result = await run(CLIENT, {})
    expect(result.error).toBeDefined()
    expect(result.tree.size).toBe(0)
  })
})
