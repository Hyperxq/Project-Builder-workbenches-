import { find, replaceContent } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'

const ROUTE = 'src/routes/authors/index.tsx'
const PAGE = 'src/features/authors/presentation/authors-page.tsx'

const SELECT = `      <Select
        value={country || 'all'}
        onValueChange={(value) =>
          void navigate({ search: { q, country: value === 'all' ? '' : value, page: 1 }, replace: true })
        }
      >
        <SelectTrigger aria-label="Filter by country" className="mb-4 w-48">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All countries</SelectItem>
          {COUNTRIES.map((name) => (
            <SelectItem key={name} value={name}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

`

function swap(path: string, source: string, edits: [anchor: string, next: string][]) {
  return edits.reduce((text, [anchor, next]) => {
    if (source.split(anchor).length !== 2) throw new Error(`${path}: expected exactly one ${JSON.stringify(anchor)}`)
    return text.replace(anchor, () => next)
  }, source)
}

export default async ({ countries }: Input) => {
  const route = await find(ROUTE).read()
  const page = await find(PAGE).read()
  if (route === undefined) throw new Error(`${ROUTE}: file not found`)
  if (page === undefined) throw new Error(`${PAGE}: file not found`)
  if (route.includes('country: z.string()')) return
  const list = countries.split(',').map((c) => `'${c.trim()}'`)

  await replaceContent(
    ROUTE,
    swap(ROUTE, route, [["  q: z.string().default('').catch(''),\n", "  q: z.string().default('').catch(''),\n  country: z.string().default('').catch(''),\n"]]),
  )
  await replaceContent(
    PAGE,
    swap(PAGE, page, [
      ["import { Skeleton } from '@/components/ui/skeleton'\n", `import {\n  Select,\n  SelectContent,\n  SelectItem,\n  SelectTrigger,\n  SelectValue,\n} from '@/components/ui/select'\nimport { Skeleton } from '@/components/ui/skeleton'\n`],
      ['const PAGE_SIZE = 10\n', `const PAGE_SIZE = 10\n\nconst COUNTRIES = [${list.join(', ')}]\n`],
      ['const { page, q } = routeApi.useSearch()', 'const { page, q, country } = routeApi.useSearch()'],
      ['      <div className="mb-4 relative max-w-xs">', `${SELECT}      <div className="mb-4 relative max-w-xs">`],
      ['search: { q: event.target.value, page: 1 }', 'search: { q: event.target.value, country, page: 1 }'],
      ['search: { q, page: page - 1 }', 'search: { q, country, page: page - 1 }'],
      ['search: { q, page: page + 1 }', 'search: { q, country, page: page + 1 }'],
      ['{data.items.map((author) => (', '{data.items.filter((author) => !country || author.country === country).map((author) => ('],
    ]),
  )
}
