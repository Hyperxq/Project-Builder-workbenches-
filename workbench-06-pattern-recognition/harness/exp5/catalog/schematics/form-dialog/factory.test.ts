import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import { runFactoryForTest } from '@pbuilder/sdk/testing'
import factory from './factory.ts'

const INPUT = { name: 'invite-member', title: 'Invite member' }
const FILES: string[] = []
const seed = () => Object.fromEntries(FILES.map((f) => [f, readFileSync(f, 'utf8')]))

describe('form-dialog', () => {
  it('writes, then changes nothing on a second run', async () => {
    const first = await runFactoryForTest(factory, INPUT, { seed: seed(), packageDir: import.meta.dir })
    expect(first.error).toBeUndefined()
    expect(first.tree.get('src/components/forms/invite-member-form-dialog.tsx')).toContain('<DialogTitle>Invite member</DialogTitle>')
    expect(first.tree.get('src/components/forms/invite-member-form-dialog.test.tsx')).toContain("describe('InviteMemberFormDialog'")
    const again = await runFactoryForTest(factory, INPUT, { seed: { ...seed(), ...Object.fromEntries(first.tree) }, packageDir: import.meta.dir })
    expect(again.error).toBeUndefined()
    expect([...again.tree.keys()]).toEqual([])
  })

})
