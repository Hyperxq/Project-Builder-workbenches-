import { describe, expect, it } from 'bun:test'
import { runFactoryForTest } from '@pbuilder/sdk/testing'
import factory from './factory.ts'

describe('not-found-page', () => {
  it('creates, then changes nothing on a second run', async () => {
    const first = await runFactoryForTest(factory, {}, { seed: {}, packageDir: import.meta.dir })
    expect(first.error).toBeUndefined()
    expect(first.tree.get('src/routes/$.tsx')).toContain("createFileRoute('/$')")
    const again = await runFactoryForTest(factory, {}, { seed: Object.fromEntries(first.tree), packageDir: import.meta.dir })
    expect(again.error).toBeUndefined()
    expect([...again.tree.keys()]).toEqual([])
  })
})
