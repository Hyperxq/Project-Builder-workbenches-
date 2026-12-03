import { find, replaceContent } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'

const SIDEBAR = 'src/app/shell/app-sidebar.tsx'
const IMPORT = /^import \{([^}]*)\} from 'lucide-react'$/m

export default async ({ to, icon }: Input) => {
  const source = await find(SIDEBAR).read()
  if (source === undefined) throw new Error(`${SIDEBAR}: file not found`)
  const entry = source.match(new RegExp(`(\\{ to: '${to}',[^}]*icon: )(\\w+)`))
  if (entry === null) throw new Error(`${SIDEBAR}: no entry for ${to}`)
  const old = entry[2]
  if (old === icon) return
  const next = source.replace(entry[0], entry[1] + icon)
  const names = new Set(IMPORT.exec(next)![1].split(',').map((n) => n.trim()))
  names.add(icon)
  if (!new RegExp(`\\b${old}\\b`).test(next.replace(IMPORT, ''))) names.delete(old)
  await replaceContent(SIDEBAR, next.replace(IMPORT, `import { ${[...names].sort().join(', ')} } from 'lucide-react'`))
}
