export type Source = { path: string; text: string }

export type Finding = {
  rule: string
  severity: 'error'
  message: string
  path: string
  range?: { start: { line: number; column: number } }
  fix?: { schematic: string }
}

/** Every migration file git knows, with its content when it was added; empty when there is no repository to ask. */
export type MigrationHistory = Record<string, string>

const REGENERATE = { schematic: 'default:resource-slice' }
const MIGRATIONS = 'apps/api/src/db/migrations/'
const NON_TENANT_TABLES = ['tenants', 'users', 'memberships', 'audit_log']

const isTest = (path: string) => /\.test\.tsx?$/.test(path)
const inModule = (path: string, suffix: string) =>
  new RegExp(`^apps/api/src/modules/[^/]+/[^/]+\\.${suffix}\\.ts$`).test(path)

function at(text: string, index: number) {
  const before = text.slice(0, index)
  const line = before.split('\n').length
  return { line, column: index - (before.lastIndexOf('\n') + 1) + 1 }
}

function found(
  rule: string,
  source: Source,
  index: number,
  message: string,
  fix?: { schematic: string },
): Finding {
  return { rule, severity: 'error', message, path: source.path, range: { start: at(source.text, index) }, ...(fix && { fix }) }
}

/** The text of the call whose `(` is at `open`, up to its matching `)`. */
function callText(text: string, open: number) {
  let depth = 0
  for (let i = open; i < text.length; i++) {
    if (text[i] === '(') depth++
    if (text[i] === ')' && --depth === 0) return text.slice(open, i + 1)
  }
  return text.slice(open)
}

const IMPORT = /^import\s[^;]*?from\s+['"]([^'"]+)['"]/gm

function importsOf(source: Source) {
  return [...source.text.matchAll(IMPORT)].map((match) => ({ spec: match[1]!, index: match.index }))
}

function v1(source: Source): Finding[] {
  if (!inModule(source.path, 'routes') || isTest(source.path)) return []
  const out = importsOf(source)
    .filter(({ spec }) => spec === 'knex' || /\/db(\/knex|\/tenant-scope)?$/.test(spec) || spec.endsWith('.repository'))
    .map(({ spec, index }) =>
      found('V1', source, index, `Routes never import knex, db or a repository ("${spec}"); call the service instead.`, REGENERATE),
    )
  for (const match of source.text.matchAll(/\b(db|trx|knex)\s*\(/g)) {
    out.push(found('V1', source, match.index, 'Routes contain no SQL or knex calls; move it to the repository.', REGENERATE))
  }
  return out
}

function v2(source: Source): Finding[] {
  if (!inModule(source.path, 'service') || isTest(source.path)) return []
  const out = importsOf(source)
    .filter(({ spec }) => spec === 'express')
    .map(({ index }) => found('V2', source, index, 'Services never import express types; take plain values.'))
  for (const match of source.text.matchAll(/\b(req|res)\b/g)) {
    out.push(found('V2', source, match.index, `Services never take or use "${match[1]}"; pass the tenant id, actor and validated input.`))
  }
  return out
}

function v3(source: Source): Finding[] {
  if (!inModule(source.path, 'routes') || isTest(source.path)) return []
  const router = /\b(?:const|let)\s+(\w+)\s*=\s*Router\(\)/.exec(source.text)?.[1]
  if (!router) return []
  const out: Finding[] = []
  const calls = new RegExp(`\\b${router}\\.(get|post|put|patch|delete|all|use)\\(`, 'g')
  for (const match of source.text.matchAll(calls)) {
    const call = callText(source.text, match.index + match[0].length - 1)
    const auth = call.indexOf('requireAuth')
    const access = call.indexOf('requireAccess(')
    const label = `${router}.${match[1]}`
    const problem =
      auth === -1
        ? `${label} has no requireAuth.`
        : access === -1
          ? `${label} has no requireAccess('<resource>:<verb>').`
          : access < auth
            ? `${label} lists requireAccess before requireAuth.`
            : /requireAccess\(\s*'[\w-]+:(read|create|update|delete)'\s*\)/.test(call)
              ? undefined
              : `${label} calls requireAccess with something other than '<resource>:<read|create|update|delete>'.`
    if (problem) out.push(found('V3', source, match.index, `${problem} Register requireAuth then requireAccess before the handler.`, REGENERATE))
  }
  return out
}

function v4(source: Source): Finding[] {
  if ((!inModule(source.path, 'repository') && !inModule(source.path, 'service')) || isTest(source.path)) return []
  const out: Finding[] = []
  for (const match of source.text.matchAll(/\b(db|trx|knex)\(([^)]*)\)/g)) {
    const table = /^\s*['"`](\w+)['"`]\s*$/.exec(match[2]!)?.[1]
    if (table && NON_TENANT_TABLES.includes(table)) continue
    const rest = source.text.slice(match.index + match[0].length)
    if (/^\s*\.insert\(/.test(rest)) {
      if (!callText(rest, rest.indexOf('(')).includes('tenant_id')) {
        out.push(found('V4', source, match.index, 'Inserts must set tenant_id explicitly.', REGENERATE))
      }
      continue
    }
    out.push(found('V4', source, match.index, 'Tenant tables are read, updated and deleted only through scoped(db, table, tenantId).', REGENERATE))
  }
  // scoped() filters only its own table, so a joined tenant table reaches every tenant's rows.
  for (const match of source.text.matchAll(/\.(?:join|leftJoin|rightJoin|innerJoin|fullOuterJoin|crossJoin)\(\s*['"`](\w+)/g)) {
    if (NON_TENANT_TABLES.includes(match[1]!)) continue
    out.push(found('V4', source, match.index, `Joining ${match[1]} bypasses scoped(); read it through scoped(db, '${match[1]}', tenantId) instead.`, REGENERATE))
  }
  return out
}

function v5(source: Source, history: MigrationHistory): Finding[] {
  if (!source.path.startsWith(MIGRATIONS) || source.path.slice(MIGRATIONS.length).includes('/')) return []
  const name = source.path.slice(MIGRATIONS.length)
  const out: Finding[] = []
  if (!/^\d{14}_[a-z0-9_]+\.ts$/.test(name)) {
    out.push(found('V5', source, 0, 'Migration files are named YYYYMMDDHHMMSS_<name>.ts.'))
  }
  if (!/export\s+(async\s+)?function\s+up\b|export\s+const\s+up\b/.test(source.text) || !/export\s+(async\s+)?function\s+down\b|export\s+const\s+down\b/.test(source.text)) {
    out.push(found('V5', source, 0, 'A migration exports both up and down.'))
  }
  const original = history[source.path]
  if (original !== undefined && original !== source.text) {
    out.push(found('V5', source, 0, 'An existing migration was edited. Migrations are append-only: revert it and add a new migration.'))
  }
  const latest = Object.keys(history).map((path) => path.slice(MIGRATIONS.length, MIGRATIONS.length + 14)).sort().pop()
  if (latest && original === undefined && name.slice(0, 14) <= latest) {
    out.push(found('V5', source, 0, `A new migration needs a timestamp later than ${latest}.`))
  }
  return out
}

function v6(source: Source): Finding[] {
  if (!source.path.startsWith('apps/web/src/') || isTest(source.path)) return []
  const isApi = /^apps\/web\/src\/features\/[^/]+\/api\.ts$/.test(source.path)
  const out: Finding[] = []
  if (!isApi) {
    for (const match of source.text.matchAll(/\bfetch\s*\(/g)) {
      out.push(found('V6', source, match.index, 'fetch is called only in features/<resource>/api.ts; wrap it in a query hook.', REGENERATE))
    }
  }
  if (source.path.endsWith('.tsx')) {
    for (const { spec, index } of importsOf(source)) {
      if (/(^|\/)api$/.test(spec)) {
        out.push(found('V6', source, index, 'Components use only the hooks from queries.ts, never api.ts.', REGENERATE))
      }
    }
  }
  return out
}

const CONTRACT_NAME = /^(?:export\s+)?(?:type|interface|const)\s+(Create\w+Input|Update\w+Input|\w+ListQuery|\w+PageSchema|\w+IdParam)\b/gm

function v7(source: Source, contractNames: string[], indexText: string | undefined): Finding[] {
  const out: Finding[] = []
  const layered =
    (inModule(source.path, 'routes') || inModule(source.path, 'service') || inModule(source.path, 'repository') || source.path.startsWith('apps/web/src/features/')) &&
    !isTest(source.path)
  if (layered) {
    for (const { spec, index } of importsOf(source)) {
      if (spec === 'zod') out.push(found('V7', source, index, 'Zod schemas live in packages/contracts, not here.', REGENERATE))
    }
    for (const match of source.text.matchAll(CONTRACT_NAME)) {
      out.push(found('V7', source, match.index, `"${match[1]}" is a contract shape; define it in packages/contracts/src/<resource>.ts and import it.`, REGENERATE))
    }
  }
  const contract = /^packages\/contracts\/src\/([\w-]+)\.ts$/.exec(source.path)?.[1]
  if (contract && contract !== 'index' && contractNames.includes(contract) && indexText !== undefined) {
    if (!new RegExp(`export\\s+\\*\\s+from\\s+['"]\\./${contract}['"]`).test(indexText)) {
      out.push(found('V7', source, 0, `packages/contracts/src/index.ts does not export ./${contract}.`, REGENERATE))
    }
  }
  return out
}

function v8(sources: Source[]): Finding[] {
  const paths = new Set(sources.map((source) => source.path))
  const out: Finding[] = []
  const firstOf = new Map<string, Source>()
  for (const source of sources) {
    const module = /^apps\/api\/src\/modules\/([^/]+)\/[^/]+\.ts$/.exec(source.path)?.[1]
    if (module && !isTest(source.path) && !firstOf.has(module)) firstOf.set(module, source)
    const page = /^(apps\/web\/src\/features\/[^/]+\/\w+Page)\.tsx$/.exec(source.path)?.[1]
    if (page && !paths.has(`${page}.test.tsx`)) {
      out.push(found('V8', source, 0, `Missing ${page.split('/').pop()}.test.tsx, the page test that uses the MSW handlers.`, REGENERATE))
    }
  }
  for (const [module, source] of firstOf) {
    for (const kind of ['repository', 'service', 'routes']) {
      if (!paths.has(`apps/api/src/modules/${module}/${module}.${kind}.test.ts`)) {
        out.push(found('V8', source, 0, `Missing ${module}.${kind}.test.ts.`, REGENERATE))
      }
    }
  }
  return out
}

export function check(sources: Source[], history: MigrationHistory): Finding[] {
  const index = sources.find((source) => source.path === 'packages/contracts/src/index.ts')?.text
  const contractNames = sources.map((s) => /^packages\/contracts\/src\/([\w-]+)\.ts$/.exec(s.path)?.[1]).filter((n): n is string => !!n)
  const present = new Set(sources.map((source) => source.path))
  const deleted: Finding[] = Object.keys(history)
    .filter((path) => !present.has(path))
    .map((path) => ({ rule: 'V5', severity: 'error', message: 'An existing migration was deleted. Migrations are append-only: restore it.', path }))
  return [
    ...deleted,
    ...sources.flatMap((source) => [
      ...v1(source),
      ...v2(source),
      ...v3(source),
      ...v4(source),
      ...v5(source, history),
      ...v6(source),
      ...v7(source, contractNames, index),
    ]),
    ...v8(sources),
  ]
}

/** Findings of the untouched base that the evaluation must not report: fingerprint -> how many. */
export type Baseline = Record<string, number>

/**
 * Identifies a finding without its position, so it survives edits above it. The text of the line stands in for
 * the position; V8 names the missing file, which does not depend on which source file carries the finding.
 */
export function fingerprint(finding: Finding, sources: Source[]): string {
  if (finding.rule === 'V8') return `V8|${finding.message}`
  const line = finding.range
    ? (sources.find((source) => source.path === finding.path)?.text.split('\n')[finding.range.start.line - 1]?.trim() ?? '')
    : ''
  return [finding.rule, finding.path, finding.message, line].join('|')
}

export function baselineOf(findings: Finding[], sources: Source[]): Baseline {
  const counts: Baseline = {}
  for (const finding of findings) {
    const key = fingerprint(finding, sources)
    counts[key] = (counts[key] ?? 0) + 1
  }
  return Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)))
}

/** Drops, per fingerprint, as many findings as the baseline holds; any beyond that are new. */
export function withoutBaseline(findings: Finding[], sources: Source[], baseline: Baseline): Finding[] {
  const seen: Baseline = {}
  return findings.filter((finding) => {
    const key = fingerprint(finding, sources)
    seen[key] = (seen[key] ?? 0) + 1
    return seen[key]! > (baseline[key] ?? 0)
  })
}
