import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import { runFactoryForTest } from '@pbuilder/sdk/testing'
import factory from './factory.ts'

const INPUT = { label: 'Docs', url: 'https://example.com/docs' }
const FILES: string[] = ["src/app/shell/app-sidebar.tsx"]
const seed = () => Object.fromEntries(FILES.map((f) => [f, readFileSync(f, 'utf8')]))

describe('sidebar-link-external', () => {
  it('edits, then changes nothing on a second run', async () => {
    const first = await runFactoryForTest(factory, INPUT, { seed: seed(), packageDir: import.meta.dir })
    expect(first.error).toBeUndefined()
    const sidebar = first.tree.get("src/app/shell/app-sidebar.tsx")
    expect(sidebar).toContain("href=\"https://example.com/docs\"")
    expect(sidebar).toContain("target=\"_blank\"")
    expect(sidebar).toContain("ExternalLink")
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
