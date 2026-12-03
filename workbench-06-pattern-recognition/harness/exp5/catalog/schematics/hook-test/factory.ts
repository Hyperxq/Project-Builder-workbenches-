import { create, find } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'

export default async ({ feature, hook, args = '' }: Input) => {
  const hooks = `src/features/${feature}/application/use-${feature}.ts`
  const source = await find(hooks).read()
  if (source === undefined) throw new Error(`${hooks}: file not found`)
  if (!source.includes(`export function ${hook}(`)) throw new Error(`${hooks}: ${hook} is not exported`)
  const test = `src/features/${feature}/application/${hook.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`).replace(/^-/, '')}.test.tsx`
  if ((await find(test).read()) !== undefined) return
  create(test, {
    template: `import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { ${hook} } from './use-${feature}'

describe('${hook}', () => {
  it('loads data from the mock API', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    )

    const { result } = renderHook(() => ${hook}(${args}), { wrapper })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toBeDefined()
  })
})
`,
    options: {},
  })
}
