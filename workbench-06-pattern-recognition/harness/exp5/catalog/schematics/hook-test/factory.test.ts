import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import { runFactoryForTest } from '@pbuilder/sdk/testing'
import factory from './factory.ts'

const INPUT = { feature: 'authors', hook: 'useAuthorsList', args: '{}' }
const FILES: string[] = ["src/features/authors/application/use-authors.ts"]
const seed = () => Object.fromEntries(FILES.map((f) => [f, readFileSync(f, 'utf8')]))

describe('hook-test', () => {
  it('creates the test, then changes nothing on a second run', async () => {
    const first = await runFactoryForTest(factory, INPUT, { seed: seed(), packageDir: import.meta.dir })
    expect(first.error).toBeUndefined()
    const test = first.tree.get("src/features/authors/application/use-authors-list.test.tsx")
    expect(test).toContain("import { useAuthorsList } from './use-authors'")
    expect(test).toContain("renderHook(() => useAuthorsList({}), { wrapper })")
    const again = await runFactoryForTest(factory, INPUT, { seed: { ...seed(), ...Object.fromEntries(first.tree) }, packageDir: import.meta.dir })
    expect(again.error).toBeUndefined()
    expect([...again.tree.keys()]).toEqual([])
  })

  it('fails without writing when the hook is not exported', async () => {
    const result = await runFactoryForTest(factory, { ...INPUT, hook: 'useNothing' }, { seed: seed(), packageDir: import.meta.dir })
    expect(result.error).toBeDefined()
    expect(result.tree.size).toBe(0)
  })

  it('fails without writing when its file is missing', async () => {
    const result = await runFactoryForTest(factory, INPUT, { seed: {}, packageDir: import.meta.dir })
    expect(result.error).toBeDefined()
    expect(result.tree.size).toBe(0)
  })
})
