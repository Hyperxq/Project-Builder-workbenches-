import { create, find } from '@pbuilder/sdk/commons'
import type { Input } from './schema.generated.ts'

export default async ({ route, heading }: Input) => {
  const path = `e2e/${route.replace(/^\/|\/$/g, '').replaceAll('/', '-') || 'home'}-heading.spec.ts`
  if ((await find(path).read()) !== undefined) return
  create(path, {
    template: `import { expect, test } from '@playwright/test'

test('${route} shows its heading', async ({ page }) => {
  await page.goto('${route}')
  await expect(page.getByRole('heading', { name: '${heading}', level: 1 })).toBeVisible()
})
`,
    options: {},
  })
}
