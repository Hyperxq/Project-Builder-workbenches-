import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/about')({
  component: AboutPanel,
})

function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl p-8">
      <h1 className="text-2xl font-semibold tracking-tight">About</h1>
      <p className="mt-1 text-sm text-muted-foreground">This admin manages the authors of the catalogue.</p>
    </div>
  )
}
