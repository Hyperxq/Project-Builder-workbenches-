import { find, replaceContent } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'

const DETAIL = 'src/features/authors/presentation/author-detail-page.tsx'
const ANCHOR = '              <Button asChild variant="outline" size="sm">\n                <Link to="/authors/$authorId/edit"'

export default async ({ key, url, label }: Input) => {
  const source = await find(DETAIL).read()
  if (source === undefined) throw new Error(`${DETAIL}: file not found`)
  const href = `href={\`${url}\${encodeURIComponent(String(author.${key}))}\`}`
  if (source.includes(href)) return
  if (source.split(ANCHOR).length !== 2) throw new Error(`${DETAIL}: expected exactly one ${JSON.stringify(ANCHOR)}`)
  await replaceContent(
    DETAIL,
    source.replace(
      ANCHOR,
      `              <Button asChild variant="outline" size="sm">
                <a ${href} target="_blank" rel="noreferrer">
                  ${label}
                </a>
              </Button>
${ANCHOR}`,
    ),
  )
}
