import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import { runFactoryForTest } from '@pbuilder/sdk/testing'
import factory from './factory.ts'

const INPUT = { name: 'SUPPORT_EMAIL', value: 'help@example.com' }
const FILES: string[] = [".env.development", "src/vite-env.d.ts"]
const seed = () => Object.fromEntries(FILES.map((f) => [f, readFileSync(f, 'utf8')]))

describe('typed-env-config', () => {
  it('writes, then changes nothing on a second run', async () => {
    const first = await runFactoryForTest(factory, INPUT, { seed: seed(), packageDir: import.meta.dir })
    expect(first.error).toBeUndefined()
    expect(first.tree.get('.env.development')).toContain('VITE_API_BASE=/api\nVITE_SUPPORT_EMAIL=help@example.com\n')
    expect(first.tree.get('src/vite-env.d.ts')).toContain('readonly VITE_SUPPORT_EMAIL: string')
    expect(first.tree.get('src/shared/config/support-email.ts')).toContain('export const supportEmail: string = import.meta.env.VITE_SUPPORT_EMAIL')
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
