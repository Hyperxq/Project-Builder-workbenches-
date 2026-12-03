import { describe, expect, it } from 'bun:test'
import { runFactoryForTest } from '@pbuilder/sdk/testing'
import factory from './factory.ts'

const INPUT = { name: 'status-callout' }

describe('ui-component', () => {
  it('creates, then changes nothing on a second run', async () => {
    const first = await runFactoryForTest(factory, INPUT, { seed: {}, packageDir: import.meta.dir })
    expect(first.error).toBeUndefined()
    const component = first.tree.get('src/components/ui/status-callout.tsx')
    expect(component).toContain('const statusCalloutVariants = cva(')
    expect(component).toContain('export { StatusCallout, statusCalloutVariants }')
    expect(first.tree.get('src/components/ui/status-callout.test.tsx')).toContain("import { StatusCallout } from './status-callout'")
    const again = await runFactoryForTest(factory, INPUT, { seed: Object.fromEntries(first.tree), packageDir: import.meta.dir })
    expect(again.error).toBeUndefined()
    expect([...again.tree.keys()]).toEqual([])
  })
})
