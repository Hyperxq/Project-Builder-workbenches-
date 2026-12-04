// Prints the baseline of a workspace as JSON: bun baseline.ts <workspace-dir>. Run by make-baseline.sh.
import { readWorkspace } from './read-workspace.ts'
import { baselineOf, check } from './rules.ts'

const sources = readWorkspace(process.argv[2] ?? '.')
const about =
  'Findings the untouched base already has, by fingerprint (rule, path, message and line text). The conventions evaluation does not report them. Regenerate with make-baseline.sh.'
process.stdout.write(`${JSON.stringify({ about, fingerprints: baselineOf(check(sources, {}), sources) }, null, 2)}\n`)
