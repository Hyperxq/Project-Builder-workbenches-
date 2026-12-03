import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import { runFactoryForTest } from '@pbuilder/sdk/testing'
import factory from './factory.ts'

const INPUT = { name: 'AuthorsByCountry', method: 'list' }
const FILES: string[] = ["src/features/authors/application/use-authors.ts"]
const seed = () => Object.fromEntries(FILES.map((f) => [f, readFileSync(f, 'utf8')]))

describe('query-hook', () => {
  it('edits, then changes nothing on a second run', async () => {
    const first = await runFactoryForTest(factory, INPUT, { seed: seed(), packageDir: import.meta.dir })
    expect(first.error).toBeUndefined()
    const hooks = first.tree.get("src/features/authors/application/use-authors.ts")
    expect(hooks).toContain("authorsByCountry: (arg: unknown) => [...authorKeys.all, 'authorsByCountry', arg] as const,")
    expect(hooks).toContain("export function useAuthorsByCountry(arg: Parameters<typeof authorsApi.list>[0]) {")
    expect(hooks).toContain("queryFn: () => authorsApi.list(arg),")
    const again = await runFactoryForTest(factory, INPUT, { seed: { ...seed(), ...Object.fromEntries(first.tree) }, packageDir: import.meta.dir })
    expect(again.error).toBeUndefined()
    expect([...again.tree.keys()]).toEqual([])
  })

  it('fails without writing when its file is missing', async () => {
    const result = await runFactoryForTest(factory, INPUT, { seed: {}, packageDir: import.meta.dir })
    expect(result.error).toBeDefined()
    expect(result.tree.size).toBe(0)
  })
})
