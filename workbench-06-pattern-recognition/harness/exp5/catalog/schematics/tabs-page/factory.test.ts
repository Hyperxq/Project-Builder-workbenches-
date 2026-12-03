import { describe, expect, it } from 'bun:test'
import { runFactoryForTest } from '@pbuilder/sdk/testing'
import factory from './factory.ts'

const INPUT = { slug: 'settings', title: 'Settings', tabs: 'General, Billing info' }

describe('tabs-page', () => {
  it('creates the route, then changes nothing on a second run', async () => {
    const first = await runFactoryForTest(factory, INPUT, { seed: {}, packageDir: import.meta.dir })
    expect(first.error).toBeUndefined()
    const route = first.tree.get('src/routes/settings.tsx')
    expect(route).toContain("createFileRoute('/settings')")
    expect(route).toContain('<Tabs defaultValue="general" className="mt-6">')
    expect(route).toContain('<TabsTrigger value="billing-info">Billing info</TabsTrigger>')
    expect(route).toContain('<TabsContent value="billing-info">')
    const again = await runFactoryForTest(factory, INPUT, { seed: Object.fromEntries(first.tree), packageDir: import.meta.dir })
    expect(again.error).toBeUndefined()
    expect([...again.tree.keys()]).toEqual([])
  })
})
