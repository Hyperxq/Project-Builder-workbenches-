import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import { runFactoryForTest } from '@pbuilder/sdk/testing'
import factory from './factory.ts'

const INPUT = { name: 'reading-stats' }
const FILES: string[] = ["mocks/core/types.ts", "mocks/handlers.ts"]
const seed = () => Object.fromEntries(FILES.map((f) => [f, readFileSync(f, 'utf8')]))

describe('mock-endpoint', () => {
  it('edits, then changes nothing on a second run', async () => {
    const first = await runFactoryForTest(factory, INPUT, { seed: seed(), packageDir: import.meta.dir })
    expect(first.error).toBeUndefined()
    expect(first.tree.get("mocks/core/types.ts")).toContain("  | 'GET_READING_STATS'\n")
    expect(first.tree.get("mocks/handlers.ts")).toContain("return [...authorHandlers(config, base), ...readingStatsHandlers(config, base)]")
    expect(first.tree.get("mocks/handlers.ts")).toContain("import { readingStatsHandlers } from './domains/reading-stats.mock'")
    expect(first.tree.get("mocks/domains/reading-stats.mock.ts")).toContain("http.get(joinUrl(base, '/reading-stats')")
    expect(first.tree.get("mocks/fixtures/reading-stats.fixture.ts")).toContain('export const READING_STATS_FIXTURE')
    expect(first.tree.get("mocks/domains/reading-stats.mock.spec.ts")).toContain('`${TEST_BASE_URL}/reading-stats`')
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
