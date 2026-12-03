import { describe, expect, it } from 'bun:test'
import { runFactoryForTest } from '@pbuilder/sdk/testing'
import factory from './factory.ts'

const INPUT = { locale: 'en-US' }

describe('date-format-util', () => {
  it('creates the helper and its test, then changes nothing on a second run', async () => {
    const first = await runFactoryForTest(factory, INPUT, { seed: {}, packageDir: import.meta.dir })
    expect(first.error).toBeUndefined()
    expect(first.tree.get("src/lib/format-date.ts")).toContain("toLocaleDateString('en-US'")
    expect(first.tree.get("src/lib/format-date.test.ts")).toContain("formatDate('2026-12-03')")
    const again = await runFactoryForTest(factory, INPUT, { seed: Object.fromEntries(first.tree), packageDir: import.meta.dir })
    expect(again.error).toBeUndefined()
    expect([...again.tree.keys()]).toEqual([])
  })
})
