import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import { runFactoryForTest } from '@pbuilder/sdk/testing'
import factory from './factory.ts'

const INPUT = { sizes: '10,20,40' }
const FILES: string[] = ["src/features/authors/presentation/authors-page.tsx", "src/routes/authors/index.tsx"]
const seed = () => Object.fromEntries(FILES.map((f) => [f, readFileSync(f, 'utf8')]))

describe('page-size-select', () => {
  it('edits, then changes nothing on a second run', async () => {
    const first = await runFactoryForTest(factory, INPUT, { seed: seed(), packageDir: import.meta.dir })
    expect(first.error).toBeUndefined()
    const page = first.tree.get("src/features/authors/presentation/authors-page.tsx")
    expect(page).toContain("const PAGE_SIZES = [10, 20, 40]")
    expect(page).toContain("useAuthorsList({ page, q, pageSize })")
    expect(page).not.toContain("PAGE_SIZE ")
    expect(first.tree.get("src/routes/authors/index.tsx")).toContain("pageSize: z.number().int().min(1).default(10).catch(10),")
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
