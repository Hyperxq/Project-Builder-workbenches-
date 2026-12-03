import { find, replaceContent } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'

const ROOT = '    <div className="mx-auto max-w-5xl p-8">\n'
const LINK_IMPORT = /import\s*\{[^}]*\bLink\b[^}]*\}\s*from '@tanstack\/react-router'/

const IMPORTS = `import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
`

export default async ({ file, label }: Input) => {
  const source = await find(file).read()
  if (source === undefined) throw new Error(`${file}: file not found`)
  if (source.includes('<Breadcrumb')) return
  if (source.split(ROOT).length !== 2) throw new Error(`${file}: expected exactly one ${JSON.stringify(ROOT)}`)
  const trail = `      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/">Overview</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>${label}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
`
  const imports = (LINK_IMPORT.test(source) ? '' : "import { Link } from '@tanstack/react-router'\n") + IMPORTS
  await replaceContent(file, imports + source.replace(ROOT, ROOT + trail))
}
