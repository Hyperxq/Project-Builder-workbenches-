import { create, find } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'

const pascal = (name: string) => name.split('-').map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join('')

export default async ({ name }: Input) => {
  const store = `src/shared/stores/${name}.store.ts`
  if ((await find(store).read()) !== undefined) return
  const hook = `use${pascal(name)}Store`
  create(store, {
    template: `import { create } from 'zustand'

type ${pascal(name)}Store = {
  isOpen: boolean
  open: () => void
  close: () => void
  toggle: () => void
}

export const ${hook} = create<${pascal(name)}Store>((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
}))
`,
    options: {},
  })
  create(`src/shared/stores/${name}.store.test.ts`, {
    template: `import { beforeEach, describe, expect, it } from 'vitest'
import { ${hook} } from './${name}.store'

describe('${hook}', () => {
  beforeEach(() => {
    ${hook}.setState({ isOpen: false })
  })

  it('opens and closes', () => {
    ${hook}.getState().open()
    expect(${hook}.getState().isOpen).toBe(true)
    ${hook}.getState().close()
    expect(${hook}.getState().isOpen).toBe(false)
  })

  it('toggles', () => {
    ${hook}.getState().toggle()
    expect(${hook}.getState().isOpen).toBe(true)
    ${hook}.getState().toggle()
    expect(${hook}.getState().isOpen).toBe(false)
  })
})
`,
    options: {},
  })
}
