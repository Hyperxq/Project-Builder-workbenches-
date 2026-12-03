import { create, find, replaceContent } from '@pbuilder/sdk/commons'

const SIDEBAR = 'src/app/shell/app-sidebar.tsx'
const MAIN = 'src/main.tsx'
const TOGGLE = 'src/app/shell/theme-toggle.tsx'
const IMPORT = "import { MockIndicator } from './mock-indicator'\n"
const FOOTER = '        <MockIndicator />\n'
const TREE = `      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
`

async function read(path: string, anchors: string[]) {
  const source = await find(path).read()
  if (source === undefined) throw new Error(`${path}: file not found`)
  for (const anchor of anchors) {
    if (source.split(anchor).length !== 2) throw new Error(`${path}: expected exactly one ${JSON.stringify(anchor)}`)
  }
  return source
}

export default async () => {
  const sidebar = await read(SIDEBAR, [IMPORT, FOOTER])
  if (sidebar.includes('<ThemeToggle />')) return
  const main = await read(MAIN, [TREE, "import { StrictMode } from 'react'\n"])
  create(TOGGLE, {
    template: `import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <Button
      variant="outline"
      size="sm"
      className="mt-2 w-full"
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
    >
      <Sun className="dark:hidden" aria-hidden />
      <Moon className="hidden dark:block" aria-hidden />
      Toggle theme
    </Button>
  )
}
`,
    options: {},
  })
  await replaceContent(
    SIDEBAR,
    sidebar.replace(IMPORT, `${IMPORT}import { ThemeToggle } from './theme-toggle'\n`).replace(FOOTER, `${FOOTER}        <ThemeToggle />\n`),
  )
  await replaceContent(
    MAIN,
    main
      .replace("import { StrictMode } from 'react'\n", "import { ThemeProvider } from 'next-themes'\nimport { StrictMode } from 'react'\n")
      .replace(
        TREE,
        `      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
${TREE.replaceAll(/^(?=.)/gm, '  ')}      </ThemeProvider>\n`,
      ),
  )
}
