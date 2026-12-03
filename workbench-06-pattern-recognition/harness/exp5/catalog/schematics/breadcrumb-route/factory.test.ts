import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import { runFactoryForTest } from '@pbuilder/sdk/testing'
import factory from './factory.ts'

const INPUT = { file: 'src/features/authors/presentation/authors-page.tsx', label: 'Authors' }
const FILES: string[] = ["src/features/authors/presentation/authors-page.tsx"]
const seed = () => Object.fromEntries(FILES.map((f) => [f, readFileSync(f, 'utf8')]))

describe('breadcrumb-route', () => {
  it('edits, then changes nothing on a second run', async () => {
    const first = await runFactoryForTest(factory, INPUT, { seed: seed(), packageDir: import.meta.dir })
    expect(first.error).toBeUndefined()
    const page = first.tree.get("src/features/authors/presentation/authors-page.tsx")
    expect(page).toContain("<BreadcrumbPage>Authors</BreadcrumbPage>")
    expect(page).toContain("} from '@/components/ui/breadcrumb'")
    expect(page?.split("from '@tanstack/react-router'").length).toBe(2)
    const again = await runFactoryForTest(factory, INPUT, { seed: { ...seed(), ...Object.fromEntries(first.tree) }, packageDir: import.meta.dir })
    expect(again.error).toBeUndefined()
    expect([...again.tree.keys()]).toEqual([])
  })

  it('imports Link when the page does not have it', async () => {
    const page = "import { Button } from '@/components/ui/button'\n\nexport function Page() {\n  return (\n    <div className=\"mx-auto max-w-5xl p-8\">\n      <h1>Help</h1>\n    </div>\n  )\n}\n"
    const result = await runFactoryForTest(factory, { file: 'src/routes/help.tsx', label: 'Help' }, { seed: { 'src/routes/help.tsx': page }, packageDir: import.meta.dir })
    expect(result.error).toBeUndefined()
    expect(result.tree.get('src/routes/help.tsx')).toContain("import { Link } from '@tanstack/react-router'")
  })

  it('fails without writing when its file is missing', async () => {
    const result = await runFactoryForTest(factory, INPUT, { seed: {}, packageDir: import.meta.dir })
    expect(result.error).toBeDefined()
    expect(result.tree.size).toBe(0)
  })
})
