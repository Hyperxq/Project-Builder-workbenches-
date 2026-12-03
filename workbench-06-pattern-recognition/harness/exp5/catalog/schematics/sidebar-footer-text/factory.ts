import { find, replaceContent } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'

const SIDEBAR = 'src/app/shell/app-sidebar.tsx'
const ANCHOR = '        <MockIndicator />\n'

export default async ({ text }: Input) => {
  const source = await find(SIDEBAR).read()
  if (source === undefined) throw new Error(`${SIDEBAR}: file not found`)
  const line = `<p className="mt-2 text-xs text-muted-foreground">{${JSON.stringify(text)}}</p>`
  if (source.includes(line)) return
  if (source.split(ANCHOR).length !== 2) throw new Error(`${SIDEBAR}: expected exactly one ${JSON.stringify(ANCHOR)}`)
  await replaceContent(SIDEBAR, source.replace(ANCHOR, () => `${ANCHOR}        ${line}\n`))
}
