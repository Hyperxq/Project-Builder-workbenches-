import { find, replaceContent } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'

const PAGE = 'src/features/authors/presentation/authors-page.tsx'
const ROUTE = 'src/routes/authors/index.tsx'

const SELECT = `      <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
        <span aria-hidden>Rows per page</span>
        <Select
          value={String(pageSize)}
          onValueChange={(value) => void navigate({ search: { q, page: 1, pageSize: Number(value) } })}
        >
          <SelectTrigger size="sm" aria-label="Rows per page">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZES.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

`

async function edit(path: string, marker: string, replacements: [string, string][]) {
  const source = await find(path).read()
  if (source === undefined) throw new Error(`${path}: file not found`)
  if (source.includes(marker)) return
  let next = source
  for (const [anchor, text] of replacements) {
    if (next.split(anchor).length !== 2) throw new Error(`${path}: expected exactly one ${JSON.stringify(anchor)}`)
    next = next.replace(anchor, text)
  }
  await replaceContent(path, next)
}

export default async ({ sizes = '10,25,50' }: Input) => {
  const list = sizes.split(',').map((size) => size.trim()).join(', ')
  await edit(PAGE, 'PAGE_SIZES', [
    ["import { Skeleton } from '@/components/ui/skeleton'\n", "import {\n  Select,\n  SelectContent,\n  SelectItem,\n  SelectTrigger,\n  SelectValue,\n} from '@/components/ui/select'\nimport { Skeleton } from '@/components/ui/skeleton'\n"],
    ['const PAGE_SIZE = 10\n', `const PAGE_SIZES = [${list}]\n`],
    ['const { page, q } = routeApi.useSearch()', 'const { page, q, pageSize } = routeApi.useSearch()'],
    ['pageSize: PAGE_SIZE })', 'pageSize })'],
    ['Math.ceil(data.total / PAGE_SIZE)', 'Math.ceil(data.total / pageSize)'],
    ['search: { q: event.target.value, page: 1 },', 'search: { q: event.target.value, page: 1, pageSize },'],
    ['search: { q, page: page - 1 }', 'search: { q, page: page - 1, pageSize }'],
    ['search: { q, page: page + 1 }', 'search: { q, page: page + 1, pageSize }'],
    ['      {isError ? (\n', `${SELECT}      {isError ? (\n`],
  ])
  await edit(ROUTE, 'pageSize:', [
    ["  q: z.string().default('').catch(''),\n", "  q: z.string().default('').catch(''),\n  pageSize: z.number().int().min(1).default(10).catch(10),\n"],
  ])
}
