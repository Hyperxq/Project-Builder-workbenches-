import { describe, expect, it } from 'bun:test'
import { readWorkspace } from './read-workspace.ts'
import { baselineOf, check, withoutBaseline, type MigrationHistory, type Source } from './rules.ts'

const base = readWorkspace(process.cwd())
const NONE: MigrationHistory = {}

const edit = (path: string, change: (text: string) => string): Source[] =>
  base.map((source) => (source.path === path ? { ...source, text: change(source.text) } : source))

// The legacy parties module breaks several rules; its findings are the baseline, as in the overlay.
const baseline = baselineOf(check(base, NONE), base)
const reported = (sources: Source[], history = NONE) => withoutBaseline(check(sources, history), sources, baseline)
const rules = (sources: Source[], history = NONE) => [...new Set(reported(sources, history).map((f) => f.rule))].sort()

const MATTERS = 'apps/api/src/modules/matters/matters'

describe('conventions', () => {
  it('finds the legacy parties module and reports nothing on the untouched base', () => {
    expect(base.length).toBeGreaterThan(30)
    const legacy = check(base, NONE)
    expect([...new Set(legacy.map((f) => f.rule))].sort()).toEqual(['V1', 'V3', 'V6', 'V7', 'V8'])
    expect(legacy.every((f) => /parties|Parties/.test(f.path + f.message))).toBe(true)
    expect(reported(base)).toEqual([])
  })

  it('reports a new violation inside the legacy parties files, including a copy of a legacy line', () => {
    const routes = 'apps/api/src/modules/parties/parties.routes.ts'
    const page = 'apps/web/src/features/parties/PartiesPage.tsx'
    expect(rules(edit(routes, (t) => `${t}\nexport const all = () => db('parties');\n`))).toEqual(['V1'])
    expect(rules(edit(routes, (t) => `${t}\npartiesRouter.get('/count', requireAuth, async (_req, res) => {\n  res.json(0);\n});\n`))).toEqual(['V3'])
    const duplicate = (t: string) => t.replace('\n  useEffect(() => {\n    if (matterId)', "\n  fetch('/api/matters?pageSize=100', { headers: authHeaders() })\n  useEffect(() => {\n    if (matterId)")
    expect(rules(edit(page, duplicate))).toEqual(['V6'])
    expect(reported(edit(page, duplicate))).toHaveLength(1)
  })

  it('stays quiet when legacy code is fixed or moves down the file', () => {
    const routes = 'apps/api/src/modules/parties/parties.routes.ts'
    expect(rules(edit(routes, (t) => `// a comment that shifts every line\n${t}`))).toEqual([])
    expect(rules(edit(routes, (t) => t.replace("partiesRouter.get('/', requireAuth, ", "partiesRouter.get('/', requireAuth, requireAccess('parties:read'), ")))).toEqual([])
  })

  it('V1: a route that imports the db or a repository', () => {
    expect(rules(edit(`${MATTERS}.routes.ts`, (t) => `import { db } from '../../db/knex';\n${t}`))).toEqual(['V1'])
    expect(rules(edit(`${MATTERS}.routes.ts`, (t) => `import * as repo from './matters.repository';\n${t}`))).toEqual(['V1'])
  })

  it('V2: a service that takes req or imports express', () => {
    expect(rules(edit(`${MATTERS}.service.ts`, (t) => `${t}\nexport const x = (req: unknown) => req;\n`))).toEqual(['V2'])
    expect(rules(edit(`${MATTERS}.service.ts`, (t) => `import type { Request } from 'express';\n${t}`))).toEqual(['V2'])
  })

  it('V3: a route without requireAuth, without requireAccess, in the wrong order or with a bad verb', () => {
    const route = (guards: string) => `mattersRouter.get('/open', ${guards}async (_req, res) => {\n  res.json([]);\n});\n`
    for (const guards of [
      '',
      "requireAccess('matters:read'), ",
      "requireAuth, ",
      "requireAccess('matters:read'), requireAuth, ",
      "requireAuth, requireAccess('matters:export'), ",
    ]) {
      expect(rules(edit(`${MATTERS}.routes.ts`, (t) => `${t}\n${route(guards)}`))).toEqual(['V3'])
    }
    expect(rules(edit(`${MATTERS}.routes.ts`, (t) => `${t}\n${route("requireAuth, requireAccess('matters:read'), ")}`))).toEqual([])
  })

  it('V4: a bare read, update or delete on a tenant table, or an insert without tenant_id', () => {
    const repo = `${MATTERS}.repository.ts`
    expect(rules(edit(repo, (t) => `${t}\nexport const all = (db: Executor) => db('matters').select();\n`))).toEqual(['V4'])
    expect(rules(edit(repo, (t) => `${t}\nexport const gone = (db: Executor) => db(TABLE).del();\n`))).toEqual(['V4'])
    expect(rules(edit(repo, (t) => t.replace('tenant_id: tenantId, ', '')))).toEqual(['V4'])
    expect(rules(edit(`${MATTERS}.service.ts`, (t) => `${t}\nexport const all = () => db('matters');\n`))).toEqual(['V4'])
  })

  it('V4: a join that brings in a tenant table outside scoped()', () => {
    const repo = `${MATTERS}.repository.ts`
    const joined = (join: string) => `${'\n'}export const withMatter = (db: Executor, tenantId: string) =>\n  scoped(db, TABLE, tenantId).${join};\n`
    expect(rules(edit(repo, (t) => `${t}${joined("join('matters', 'matters.id', 'x.matter_id')")}`))).toEqual(['V4'])
    expect(rules(edit(repo, (t) => `${t}${joined("leftJoin('clients as c', 'c.id', 'x.client_id')")}`))).toEqual(['V4'])
    expect(rules(edit(repo, (t) => `${t}${joined("join('users', 'users.id', 'x.user_id')")}`))).toEqual([])
  })

  it('V5: an edited, deleted or out-of-order migration, and a badly named one', () => {
    const path = 'apps/api/src/db/migrations/20260101000004_create_matters.ts'
    const history: MigrationHistory = Object.fromEntries(base.filter((s) => s.path.includes('/db/migrations/')).map((s) => [s.path, s.text]))
    expect(rules(base, history)).toEqual([])
    expect(rules(edit(path, (t) => `${t}// changed\n`), history)).toEqual(['V5'])
    expect(rules(base.filter((s) => s.path !== path), history)).toEqual(['V5'])
    const added = { path: 'apps/api/src/db/migrations/20250101000000_old.ts', text: 'export async function up() {}\nexport async function down() {}\n' }
    expect(rules([...base, added], history)).toEqual(['V5'])
    expect(rules([...base, { path: 'apps/api/src/db/migrations/add_things.ts', text: added.text }])).toEqual(['V5'])
    expect(rules([...base, { path: 'apps/api/src/db/migrations/20270101000000_no_down.ts', text: 'export async function up() {}\n' }])).toEqual(['V5'])
  })

  it('V6: fetch outside api.ts, or a component importing api.ts', () => {
    expect(rules(edit('apps/web/src/features/matters/MattersPage.tsx', (t) => `${t}\nexport const x = () => fetch('/a');\n`))).toEqual(['V6'])
    expect(rules(edit('apps/web/src/features/matters/queries.ts', (t) => `${t}\nexport const y = () => fetch('/a');\n`))).toEqual(['V6'])
    expect(rules(edit('apps/web/src/features/matters/MattersPage.tsx', (t) => `import { fetchMatters } from './api';\n${t}`))).toEqual(['V6'])
  })

  it('V7: zod or a contract shape outside packages/contracts, or a contract missing from the index', () => {
    expect(rules(edit(`${MATTERS}.routes.ts`, (t) => `import { z } from 'zod';\n${t}`))).toEqual(['V7'])
    expect(rules(edit(`${MATTERS}.service.ts`, (t) => `${t}\ntype CreateMatterInput = { title: string };\n`))).toEqual(['V7'])
    expect(rules(edit('apps/web/src/features/matters/queries.ts', (t) => `${t}\nconst MatterListQuery = {};\n`))).toEqual(['V7'])
    expect(rules(edit('packages/contracts/src/index.ts', (t) => t.replace("export * from './matters';\n", '')))).toEqual(['V7'])
  })

  it('V8: a module without one of its three tests, or a page without its test', () => {
    for (const kind of ['repository', 'service', 'routes']) {
      expect(rules(base.filter((s) => s.path !== `${MATTERS}.${kind}.test.ts`))).toEqual(['V8'])
    }
    expect(rules(base.filter((s) => s.path !== 'apps/web/src/features/matters/MattersPage.test.tsx'))).toEqual(['V8'])
  })

  it('never reports the holdout rules and names the generator as the fix', () => {
    const findings = reported(
      edit(`${MATTERS}.service.ts`, (t) => t.replace("await recordAudit(trx, { ...actor, action: 'create', entity: 'matter', entityId: matter.id });", '')),
    )
    expect(findings).toEqual([])
    const v8 = reported(base.filter((s) => s.path !== `${MATTERS}.service.test.ts`))
    expect(v8[0]).toMatchObject({ rule: 'V8', severity: 'error', fix: { schematic: 'default:resource-slice' } })
    expect(v8[0]!.path).toStartWith('apps/api/src/modules/matters/')
  })
})
