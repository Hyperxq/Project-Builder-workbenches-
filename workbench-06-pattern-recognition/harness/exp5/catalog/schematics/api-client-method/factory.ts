import { find, replaceContent } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'

export default async ({ feature, name, path, response }: Input) => {
  const file = `src/features/${feature}/infrastructure/${feature}.api.ts`
  const source = await find(file).read()
  if (source === undefined) throw new Error(`${file}: file not found`)
  if (source.includes(`  ${name}: (`)) return
  const close = source.lastIndexOf('\n}')
  if (close === -1) throw new Error(`${file}: no closing brace`)
  await replaceContent(
    file,
    `${source.slice(0, close + 1)}\n  ${name}: () => api<${response}>('${path}'),\n${source.slice(close + 1)}`,
  )
}
