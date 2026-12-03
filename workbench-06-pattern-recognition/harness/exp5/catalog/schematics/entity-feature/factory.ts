import { create, find } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'

const camel = (name: string) => name.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())
const pascal = (name: string) => camel(name).replace(/^\w/, (c) => c.toUpperCase())

export default async ({ singular, plural, title }: Input) => {
  const dir = `src/features/${plural}`
  if ((await find(`${dir}/domain/${singular}.ts`).read()) !== undefined) return
  const [one, many, One, Many] = [camel(singular), camel(plural), pascal(singular), pascal(plural)]

  create(`${dir}/domain/${singular}.ts`, {
    template: `import { z } from 'zod'

export const ${one}Schema = z.object({
  ${one}Id: z.number().int().positive(),
  name: z.string().trim().min(1, 'Name is required'),
})

export type ${One} = z.infer<typeof ${one}Schema>
`,
    options: {},
  })
  create(`${dir}/infrastructure/${plural}.api.ts`, {
    template: `import { api } from '@/shared/api/client'
import { toQueryString } from '@/shared/api/pagination'
import type { ListParams, Paginated } from '@/shared/api/pagination'
import type { ${One} } from '../domain/${singular}'

export const ${many}Api = {
  list: (params: ListParams = {}) => api<Paginated<${One}>>(\`/${plural}\${toQueryString(params)}\`),
}
`,
    options: {},
  })
  create(`${dir}/application/use-${plural}.ts`, {
    template: `import { useQuery } from '@tanstack/react-query'
import type { ListParams } from '@/shared/api/pagination'
import { ${many}Api } from '../infrastructure/${plural}.api'

export const ${one}Keys = {
  all: ['${plural}'] as const,
  lists: () => [...${one}Keys.all, 'list'] as const,
  list: (params: ListParams) => [...${one}Keys.lists(), params] as const,
}

export function use${Many}List(params: ListParams) {
  return useQuery({
    queryKey: ${one}Keys.list(params),
    queryFn: () => ${many}Api.list(params),
    placeholderData: (previous) => previous,
  })
}
`,
    options: {},
  })
  create(`${dir}/presentation/${plural}-page.tsx`, {
    template: `import { Skeleton } from '@/components/ui/skeleton'
import { use${Many}List } from '../application/use-${plural}'

export function ${Many}Page() {
  const { data, isPending, isError } = use${Many}List({})

  return (
    <div className="mx-auto max-w-5xl p-8">
      <h1 className="text-2xl font-semibold tracking-tight">${title}</h1>
      {isError ? (
        <p className="mt-4 text-sm text-muted-foreground">Something went wrong loading ${plural}.</p>
      ) : isPending ? (
        <Skeleton className="mt-4 h-10 w-full" aria-label="Loading ${plural}" />
      ) : (
        <ul className="mt-4 divide-y rounded-lg border">
          {data.items.map((${one}) => (
            <li key={${one}.${one}Id} className="p-3 text-sm">
              {${one}.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
`,
    options: {},
  })
}
