import { create, find } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'

const pascal = (slug: string) => slug.split('-').map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join('')
const value = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, '-')

export default async ({ slug, title, tabs }: Input) => {
  const route = `src/routes/${slug}.tsx`
  if ((await find(route).read()) !== undefined) return
  const labels = tabs.split(',').map((label) => label.trim())
  const name = `${pascal(slug)}Page`
  create(route, {
    template: `import { createFileRoute } from '@tanstack/react-router'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export const Route = createFileRoute('/${slug}')({
  component: ${name},
})

function ${name}() {
  return (
    <div className="mx-auto max-w-5xl p-8">
      <h1 className="text-2xl font-semibold tracking-tight">${title}</h1>
      <Tabs defaultValue="${value(labels[0]!)}" className="mt-6">
        <TabsList>
${labels.map((label) => `          <TabsTrigger value="${value(label)}">${label}</TabsTrigger>`).join('\n')}
        </TabsList>
${labels.map((label) => `        <TabsContent value="${value(label)}">
          <p className="text-muted-foreground">${label} content goes here.</p>
        </TabsContent>`).join('\n')}
      </Tabs>
    </div>
  )
}
`,
    options: {},
  })
}
