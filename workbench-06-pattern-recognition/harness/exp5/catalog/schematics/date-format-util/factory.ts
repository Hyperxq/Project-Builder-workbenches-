import { create, find } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'

const HELPER = 'src/lib/format-date.ts'
const TEST = 'src/lib/format-date.test.ts'

export default async ({ locale }: Input) => {
  if ((await find(HELPER).read()) !== undefined) return
  create(HELPER, {
    template: `export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('${locale}', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}
`,
    options: {},
  })
  create(TEST, {
    template: `import { describe, expect, it } from 'vitest'
import { formatDate } from './format-date'

describe('formatDate', () => {
  it('formats an ISO date', () => {
    expect(formatDate('2026-12-03')).toContain('2026')
    expect(formatDate('2026-12-31')).toContain('31')
  })
})
`,
    options: {},
  })
}
