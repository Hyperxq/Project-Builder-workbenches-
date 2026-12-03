import { create, find, replaceContent } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'

const TYPES = 'mocks/core/types.ts'
const HANDLERS = 'mocks/handlers.ts'
const LAST_KEY = "  | 'DELETE_AUTHOR'\n"
const LAST_IMPORT = "import { authorHandlers } from './domains/authors.mock'\n"
const LAST_SPREAD = '...authorHandlers(config, base)'

const once = (path: string, source: string, anchor: string, next: string) => {
  if (source.split(anchor).length !== 2) throw new Error(`${path}: expected exactly one ${JSON.stringify(anchor)}`)
  return source.replace(anchor, () => next)
}

export default async ({ name }: Input) => {
  const domain = `mocks/domains/${name}.mock.ts`
  if ((await find(domain).read()) !== undefined) return
  const types = await find(TYPES).read()
  const handlers = await find(HANDLERS).read()
  if (types === undefined) throw new Error(`${TYPES}: file not found`)
  if (handlers === undefined) throw new Error(`${HANDLERS}: file not found`)

  const id = name.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())
  const upper = name.replaceAll('-', '_').toUpperCase()
  const key = `GET_${upper}`
  const fixture = `${upper}_FIXTURE`

  create(`mocks/fixtures/${name}.fixture.ts`, {
    template: `export const ${fixture} = [{ id: 1, name: 'Example' }]
`,
    options: {},
  })
  create(domain, {
    template: `import { HttpResponse, http, passthrough } from 'msw'
import type { HttpHandler } from 'msw'
import { shouldMock, type MockConfig } from '../core/mock.config'
import { joinUrl } from '../core/url'
import { ${fixture} } from '../fixtures/${name}.fixture'

export function ${id}Handlers(config: MockConfig, base: string): HttpHandler[] {
  return [
    http.get(joinUrl(base, '/${name}'), () => {
      if (!shouldMock(config, '${key}')) return passthrough()
      return HttpResponse.json(${fixture})
    }),
  ]
}
`,
    options: {},
  })
  create(`mocks/domains/${name}.mock.spec.ts`, {
    template: `import { describe, expect, it } from 'vitest'
import { ${fixture} } from '../fixtures/${name}.fixture'
import { TEST_BASE_URL } from '../setup-test-mocking'

describe('${name} mock domain', () => {
  it('serves the fixture on GET /${name}', async () => {
    const response = await fetch(\`\${TEST_BASE_URL}/${name}\`)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(${fixture})
  })
})
`,
    options: {},
  })
  await replaceContent(TYPES, once(TYPES, types, LAST_KEY, `${LAST_KEY}  | '${key}'\n`))
  await replaceContent(
    HANDLERS,
    once(
      HANDLERS,
      once(HANDLERS, handlers, LAST_IMPORT, `${LAST_IMPORT}import { ${id}Handlers } from './domains/${name}.mock'\n`),
      LAST_SPREAD,
      `${LAST_SPREAD}, ...${id}Handlers(config, base)`,
    ),
  )
}
