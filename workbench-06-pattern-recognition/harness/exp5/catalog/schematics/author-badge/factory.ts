import { find, replaceContent } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'

const PATH = 'src/features/authors/presentation/author-detail-page.tsx'
const IMPORT_ANCHOR = "import { Button } from '@/components/ui/button'"
const BADGE_IMPORT = "import { Badge } from '@/components/ui/badge'\n"
const NAME_ANCHOR = '              <ActiveBadge active={author.active} />'

export default async ({ key }: Input) => {
  const source = await find(PATH).read()
  if (source === undefined) throw new Error(`${PATH}: file not found`)
  const badge = `{author.${key} && <Badge variant="secondary">{author.${key}}</Badge>}`
  if (source.includes(badge)) return
  for (const anchor of [IMPORT_ANCHOR, NAME_ANCHOR]) {
    if (source.split(anchor).length !== 2) throw new Error(`${PATH}: expected exactly one ${JSON.stringify(anchor)}`)
  }
  const withImport = source.includes(BADGE_IMPORT) ? source : source.replace(IMPORT_ANCHOR, BADGE_IMPORT + IMPORT_ANCHOR)
  await replaceContent(PATH, withImport.replace(NAME_ANCHOR, `${NAME_ANCHOR}\n              ${badge}`))
}
