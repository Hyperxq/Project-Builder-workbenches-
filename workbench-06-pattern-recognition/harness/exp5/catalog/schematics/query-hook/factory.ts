import { find, replaceContent } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'

const PATH = 'src/features/authors/application/use-authors.ts'
const KEYS_ANCHOR = '  detail: (authorId: number) => [...authorKeys.details(), authorId] as const,\n'

export default async ({ name, method }: Input) => {
  const source = await find(PATH).read()
  if (source === undefined) throw new Error(`${PATH}: file not found`)
  const hook = `use${name}`
  if (source.includes(`export function ${hook}(`)) return
  if (source.split(KEYS_ANCHOR).length !== 2) throw new Error(`${PATH}: expected exactly one ${JSON.stringify(KEYS_ANCHOR)}`)
  const key = name.charAt(0).toLowerCase() + name.slice(1)
  await replaceContent(
    PATH,
    `${source.replace(KEYS_ANCHOR, `${KEYS_ANCHOR}  ${key}: (arg: unknown) => [...authorKeys.all, '${key}', arg] as const,\n`)}
export function ${hook}(arg: Parameters<typeof authorsApi.${method}>[0]) {
  return useQuery({
    queryKey: authorKeys.${key}(arg),
    queryFn: () => authorsApi.${method}(arg),
  })
}
`,
  )
}
