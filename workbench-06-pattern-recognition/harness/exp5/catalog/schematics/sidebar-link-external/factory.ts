import * as react from '@pbuilder/sdk/react'
import type { Input } from './schema.generated.ts'

const link = ({ label, url }: Input) => `<a
  href="${url}"
  target="_blank"
  rel="noreferrer"
  className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
>
  <ExternalLink className="size-4" aria-hidden />
  ${label}
</a>`

export default async (input: Input) => {
  await react
    .find('src/app/shell/app-sidebar.tsx')
    .addImport('ExternalLink', 'lucide-react', { position: 'sorted' })
    .addJsxChild({ tag: 'nav', props: { 'aria-label': '"Main"' } }, link(input).replaceAll('\n', '\n        '))
}
