import { create, find } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'

export default async ({ name }: Input) => {
  const path = `src/components/ui/${name}.tsx`
  if ((await find(path).read()) !== undefined) return
  const Pascal = name.split('-').map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join('')
  const variants = `${Pascal.charAt(0).toLowerCase()}${Pascal.slice(1)}Variants`
  create(path, {
    template: `import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const ${variants} = cva("rounded-lg border px-4 py-3 text-sm", {
  variants: {
    variant: {
      default: "bg-card text-card-foreground",
      destructive: "border-destructive/50 text-destructive",
    },
  },
  defaultVariants: {
    variant: "default",
  },
})

function ${Pascal}({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof ${variants}>) {
  return (
    <div
      data-slot="${name}"
      data-variant={variant}
      className={cn(${variants}({ variant }), className)}
      {...props}
    />
  )
}

export { ${Pascal}, ${variants} }
`,
    options: {},
  })
  create(`src/components/ui/${name}.test.tsx`, {
    template: `import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ${Pascal} } from './${name}'

describe('${Pascal}', () => {
  it('renders its children with the default variant', () => {
    render(<${Pascal}>Hello</${Pascal}>)
    expect(screen.getByText('Hello')).toHaveAttribute('data-variant', 'default')
  })

  it('applies the requested variant', () => {
    render(<${Pascal} variant="destructive">Careful</${Pascal}>)
    expect(screen.getByText('Careful')).toHaveClass('text-destructive')
  })
})
`,
    options: {},
  })
}
