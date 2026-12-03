import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { glob } from '@pbuilder/sdk/commons'
import type { Input, Result } from './schema.generated.ts'
import { check, withoutBaseline, type Baseline, type MigrationHistory, type Source } from './rules.ts'

const MIGRATIONS = 'apps/api/src/db/migrations'

// The runner's cwd is a scratch directory; this file lives at <workspace>/schematics/conventions.
const WORKSPACE = resolve(import.meta.dir, '../..')

function git(args: string[]) {
  try {
    return execFileSync('git', ['-C', WORKSPACE, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  } catch {
    return ''
  }
}

// Shipped with the factory overlay, next to project-builder.json. Without it every finding is reported.
function baseline(): Baseline {
  try {
    return JSON.parse(readFileSync(resolve(WORKSPACE, 'conventions-baseline.json'), 'utf8')).fingerprints ?? {}
  } catch {
    return {}
  }
}

function migrationHistory(): MigrationHistory {
  const history: MigrationHistory = {}
  const lines = (output: string) => output.split('\n').filter(Boolean)
  for (const path of lines(git(['log', '--relative', '--diff-filter=A', '--name-only', '--format=', '--', MIGRATIONS]))) {
    const [rev] = lines(git(['log', '--diff-filter=A', '--format=%H', '-1', '--', path]))
    const content = rev === undefined ? '' : git(['show', `${rev}:./${path}`])
    if (content !== '') history[path] = content
  }
  return history
}

export default async (_input: Input): Promise<Result> => {
  const sources: Source[] = []
  for (const handle of await glob('{apps,packages}/**/*.{ts,tsx}')) {
    const text = await handle.read()
    if (text !== undefined) sources.push({ path: handle.path, text })
  }
  return { items: withoutBaseline(check(sources, migrationHistory()), sources, baseline()) }
}
