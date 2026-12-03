import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import { runFactoryForTest } from '@pbuilder/sdk/testing'
import factory from './factory.ts'

const INPUT = { text: 'Internal tool' }
const FILES: string[] = ["src/app/shell/app-sidebar.tsx"]
const seed = () => Object.fromEntries(FILES.map((f) => [f, readFileSync(f, 'utf8')]))

describe('sidebar-footer-text', () => {
  it('edits, then changes nothing on a second run', async () => {
    const first = await runFactoryForTest(factory, INPUT, { seed: seed(), packageDir: import.meta.dir })
    expect(first.error).toBeUndefined()
    expect(first.tree.get("src/app/shell/app-sidebar.tsx")).toContain('<MockIndicator />\n        <p className="mt-2 text-xs text-muted-foreground">{"Internal tool"}</p>')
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
