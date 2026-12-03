import { create, find } from '@pbuilder/sdk/commons'

const PATH = 'src/components/empty-state.tsx'

export default async () => {
  if ((await find(PATH).read()) !== undefined) return
  create(PATH, {
    template: `import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description?: string
  /** Optional call to action rendered below the text. */
  children?: ReactNode
}

export function EmptyState({ icon: Icon, title, description, children }: EmptyStateProps) {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon aria-hidden />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {children && <EmptyContent>{children}</EmptyContent>}
    </Empty>
  )
}
`,
    options: {},
  })
  create('src/components/empty-state.test.tsx', {
    template: `import { render, screen } from '@testing-library/react'
import { Inbox } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { EmptyState } from './empty-state'

describe('EmptyState', () => {
  it('renders the title, the description and the action', () => {
    render(
      <EmptyState icon={Inbox} title="Nothing here" description="Create the first one.">
        <button type="button">Create</button>
      </EmptyState>,
    )

    expect(screen.getByText('Nothing here')).toBeInTheDocument()
    expect(screen.getByText('Create the first one.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Create' })).toBeInTheDocument()
  })

  it('omits the description and the action when not given', () => {
    render(<EmptyState icon={Inbox} title="Nothing here" />)

    expect(screen.getByText('Nothing here')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
`,
    options: {},
  })
}
