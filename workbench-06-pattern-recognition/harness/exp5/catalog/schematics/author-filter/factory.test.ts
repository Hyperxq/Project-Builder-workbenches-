import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import { runFactoryForTest } from '@pbuilder/sdk/testing'
import factory from './factory.ts'

const INPUT = { countries: 'Argentina, Colombia' }
const FILES: string[] = ["src/routes/authors/index.tsx", "src/features/authors/presentation/authors-page.tsx"]
const seed = () => Object.fromEntries(FILES.map((f) => [f, readFileSync(f, 'utf8')]))

describe('author-filter', () => {
  it('edits, then changes nothing on a second run', async () => {
    const first = await runFactoryForTest(factory, INPUT, { seed: seed(), packageDir: import.meta.dir })
    expect(first.error).toBeUndefined()
    expect(first.tree.get("src/routes/authors/index.tsx")).toContain("country: z.string().default('').catch('')")
    const page = first.tree.get("src/features/authors/presentation/authors-page.tsx")
    expect(page).toContain("const COUNTRIES = ['Argentina', 'Colombia']")
    expect(page).toContain('<SelectTrigger aria-label="Filter by country"')
    expect(page).toContain('search: { q, country, page: page + 1 }')
    expect(page).toContain('data.items.filter((author) => !country || author.country === country)')
    const again = await runFactoryForTest(factory, INPUT, { seed: { ...seed(), ...Object.fromEntries(first.tree) }, packageDir: import.meta.dir })
    expect(again.error).toBeUndefined()
    expect([...again.tree.keys()]).toEqual([])
  })

  it('fails without writing when its files are missing', async () => {
    const result = await runFactoryForTest(factory, INPUT, { seed: {}, packageDir: import.meta.dir })
    expect(result.error).toBeDefined()
    expect(result.tree.size).toBe(0)
  })
})
