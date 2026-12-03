import { create, find } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'

const pascal = (name: string) => name.split('-').map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join('')

export default async ({ name, title }: Input) => {
  const path = `src/components/forms/${name}-form-dialog.tsx`
  if ((await find(path).read()) !== undefined) return
  const component = `${pascal(name)}FormDialog`
  create(path, {
    template: `import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const schema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
})

export type ${component}Values = z.infer<typeof schema>

interface ${component}Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: ${component}Values) => void
}

export function ${component}({ open, onOpenChange, onSubmit }: ${component}Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<${component}Values>({ resolver: zodResolver(schema) })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>${title}</DialogTitle>
          <DialogDescription>Fill in the details and save.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit((values) => onSubmit(values))} noValidate className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="${name}-name">Name</Label>
            <Input id="${name}-name" aria-invalid={errors.name !== undefined} {...register('name')} />
            {errors.name && (
              <p role="alert" className="text-xs text-destructive">
                {errors.name.message}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type="submit" size="sm">
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
`,
    options: {},
  })
  create(`src/components/forms/${name}-form-dialog.test.tsx`, {
    template: `import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ${component} } from './${name}-form-dialog'

describe('${component}', () => {
  it('shows a validation error on empty submit and does not submit', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<${component} open onOpenChange={() => {}} onSubmit={onSubmit} />)

    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByText('Name is required')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits the typed values', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<${component} open onOpenChange={() => {}} onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText('Name'), 'Ada')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ name: 'Ada' }))
  })
})
`,
    options: {},
  })
}
