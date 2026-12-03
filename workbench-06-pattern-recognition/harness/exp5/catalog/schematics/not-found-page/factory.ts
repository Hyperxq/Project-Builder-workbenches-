import { create, find } from '@pbuilder/sdk/commons'

const ROUTE = 'src/routes/$.tsx'

export default async () => {
  if ((await find(ROUTE).read()) !== undefined) return
  create(ROUTE, {
    template: `import { Link, createFileRoute } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/$')({
  component: NotFoundPage,
})

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-5xl p-8">
      <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-1 text-sm text-muted-foreground">The page you are looking for does not exist.</p>
      <Button asChild size="sm" className="mt-4">
        <Link to="/">Back to Overview</Link>
      </Button>
    </div>
  )
}
`,
    options: {},
  })
}
