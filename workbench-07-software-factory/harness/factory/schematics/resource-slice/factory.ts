import { create, find, glob, replaceContent } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'
import { buildModel } from './model.ts'
import * as api from './render-api.ts'
import * as web from './render-web.ts'

const MIGRATIONS = 'apps/api/src/db/migrations'
const API_SRC = 'apps/api/src'
const WEB_SRC = 'apps/web/src'

async function read(path: string) {
  const source = await find(path).read()
  if (source === undefined) throw new Error(`${path}: file not found, is this the case management base?`)
  return source
}

function insertAfterLast(source: string, pattern: RegExp, line: string, path: string) {
  const last = [...source.matchAll(pattern)].pop()
  if (!last) throw new Error(`${path}: no anchor matching ${pattern}`)
  const at = last.index + last[0].length
  return `${source.slice(0, at)}\n${line}${source.slice(at)}`
}

function insertBefore(source: string, anchor: string, text: string, path: string) {
  if (source.split(anchor).length !== 2) throw new Error(`${path}: expected exactly one ${JSON.stringify(anchor)}`)
  return source.replace(anchor, () => `${text}${anchor}`)
}

const stamp = (date: Date) =>
  date.toISOString().replace(/\D/g, '').slice(0, 14)

/** A timestamp later than every migration already in the workspace. */
function nextTimestamp(existing: string[]) {
  const latest = Math.max(0, ...existing.map((path) => Number(/\/(\d{14})_/.exec(path)?.[1] ?? 0)))
  const now = Number(stamp(new Date()))
  if (now > latest) return String(now)
  const date = new Date(Date.UTC(+String(latest).slice(0, 4), +String(latest).slice(4, 6) - 1, +String(latest).slice(6, 8), +String(latest).slice(8, 10), +String(latest).slice(10, 12), +String(latest).slice(12, 14)) + 1000)
  return stamp(date)
}

export default async (input: Input) => {
  const m = buildModel(input)
  const apiDir = `${API_SRC}/modules/${m.kebabPlural}`
  const webDir = `${WEB_SRC}/features/${m.kebabPlural}`

  const existing = (await glob(`${MIGRATIONS}/*.ts`)).map((handle) => handle.path)
  if (existing.some((path) => path.endsWith(`_create_${m.table}.ts`))) {
    throw new Error(`${m.table} already has a create migration, is ${m.plural} already generated?`)
  }

  const files = {
    [`packages/contracts/src/${m.kebabPlural}.ts`]: api.contract(m),
    [`${MIGRATIONS}/${nextTimestamp(existing)}_create_${m.table}.ts`]: api.migration(m),
    [`${apiDir}/${m.kebabPlural}.repository.ts`]: api.repository(m),
    [`${apiDir}/${m.kebabPlural}.service.ts`]: api.service(m),
    [`${apiDir}/${m.kebabPlural}.routes.ts`]: api.routes(m),
    [`${apiDir}/${m.kebabPlural}.repository.test.ts`]: api.repositoryTest(m),
    [`${apiDir}/${m.kebabPlural}.service.test.ts`]: api.serviceTest(m),
    [`${apiDir}/${m.kebabPlural}.routes.test.ts`]: api.routesTest(m),
    [`${webDir}/api.ts`]: web.api(m),
    [`${webDir}/queries.ts`]: web.queries(m),
    [`${webDir}/${m.pascalPlural}Page.tsx`]: web.page(m),
    [`${webDir}/${m.pascalPlural}Page.test.tsx`]: web.pageTest(m),
  }

  const indexPath = 'packages/contracts/src/index.ts'
  const contractsIndex = await read(indexPath)

  const appPath = `${API_SRC}/app.ts`
  let app = await read(appPath)
  app = insertAfterLast(app, /^import .*routes';$/gm, `import { ${m.plural}Router } from './modules/${m.kebabPlural}/${m.kebabPlural}.routes';`, appPath)
  app = insertBefore(app, '  app.use(errorMiddleware);', `  app.use('/api/${m.kebabPlural}', ${m.plural}Router);\n`, appPath)

  const helpersPath = `${API_SRC}/test/helpers.ts`
  const helpers = insertBefore(await read(helpersPath), 'matters, memberships', `${m.table}, `, helpersPath)

  const appTsxPath = `${WEB_SRC}/App.tsx`
  let appTsx = await read(appTsxPath)
  appTsx = insertAfterLast(appTsx, /^import \{ \w+Page \} from '\.\/features\/.*';$/gm, `import { ${m.pascalPlural}Page } from './features/${m.kebabPlural}/${m.pascalPlural}Page';`, appTsxPath)
  appTsx = insertBefore(appTsx, '];\n\nexport function App', `  { id: '${m.kebabPlural}', label: '${m.labelPlural}', page: <${m.pascalPlural}Page /> },\n`, appTsxPath)

  const handlersPath = `${WEB_SRC}/mocks/handlers.ts`
  let handlers = await read(handlersPath)
  handlers = insertAfterLast(handlers, /^import .*;$/gm, `import type { ${m.pascal}, Create${m.pascal}Input } from '@base/contracts';`, handlersPath)
  handlers = insertBefore(handlers, 'export const handlers = [', web.handlersBlock(m), handlersPath)
  handlers = handlers.replace(/export const handlers = \[(.*)\];/, (_, rest: string) => `export const handlers = [${rest}, ...${m.plural}Handlers];`)

  for (const [path, content] of Object.entries(files)) create(path, { template: content, options: {} })
  replaceContent(indexPath, `${contractsIndex.endsWith('\n') ? contractsIndex : `${contractsIndex}\n`}export * from './${m.kebabPlural}';\n`)
  replaceContent(appPath, app)
  replaceContent(helpersPath, helpers)
  replaceContent(appTsxPath, appTsx)
  replaceContent(handlersPath, handlers)
}
