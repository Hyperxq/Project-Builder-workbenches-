import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import type { Source } from './rules.ts'

/** The ts and tsx files under apps/ and packages/ of a workspace, as the evaluation sees them. */
export function readWorkspace(root: string): Source[] {
  const out: Source[] = []
  const walk = (dir: string) => {
    for (const entry of readdirSync(join(root, dir))) {
      if (entry === 'node_modules') continue
      const path = `${dir}/${entry}`
      if (statSync(join(root, path)).isDirectory()) walk(path)
      else if (/\.tsx?$/.test(entry)) out.push({ path, text: readFileSync(join(root, path), 'utf8') })
    }
  }
  walk('apps')
  walk('packages')
  return out
}
