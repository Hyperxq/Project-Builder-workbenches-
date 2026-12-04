/**
 * Verdicts of observational workbenches (one condition, no arms), such as
 * workbench 08. Each session leaves `results/<date>/<session>/verdict.json`,
 * written by the workbench's deterministic checker. The rule below is the one
 * its PROTOCOL.md registers.
 */

export interface VerdictFile {
  case: string
  task_done: boolean
  scenarios: {
    scenario: string
    passed: boolean
    predicates: { predicate: string; args: unknown[]; passed: boolean; detail: string }[]
  }[]
}

export interface Session {
  workbench: string
  date: string
  session: string
  case: string
  taskDone: boolean
  scenarios: VerdictFile['scenarios']
}

export interface ScenarioVerdict {
  scenario: string
  cases: string[]
  passed: number
  counted: number
  holds: boolean
  sessions: { session: string; passed: boolean; counted: boolean }[]
  failures: { session: string; details: string[] }[]
}

/** Plain-language reading of one run, written by the experimenter in `results/<date>/findings.json`. */
export interface Findings {
  summary: string
  observed: Record<string, string>
}

const TASK_DONE = 'task done (not a rule)'

export function parseSession(path: string, file: VerdictFile): Session | null {
  // ../../../<workbench>/results/<date>/<session>/verdict.json
  const parts = path.split('/')
  if (parts.at(-1) !== 'verdict.json' || parts.at(-4) !== 'results') return null
  return {
    workbench: parts.at(-5) ?? '',
    date: parts.at(-3) ?? '',
    session: parts.at(-2) ?? '',
    case: file.case,
    taskDone: file.task_done,
    scenarios: file.scenarios,
  }
}

export function loadSessions(): Session[] {
  const modules = import.meta.glob<{ default: VerdictFile }>(
    '../../../workbench-*/results/*/*/verdict.json',
    { eager: true },
  )
  return Object.entries(modules)
    .map(([path, mod]) => parseSession(path, mod.default))
    .filter((session): session is Session => session !== null)
    .sort((a, b) => a.session.localeCompare(b.session))
}

/** Sessions of the most recent run date: earlier runs never mix into the current verdict. */
export function latestSessions(sessions: Session[]): Session[] {
  const date = sessions.map((session) => session.date).sort().at(-1)
  return sessions.filter((session) => session.date === date)
}

/** Findings keyed by `<workbench>/<date>`. */
export function loadFindings(): Map<string, Findings> {
  const modules = import.meta.glob<{ default: Findings }>('../../../workbench-*/results/*/findings.json', {
    eager: true,
  })
  return new Map(
    Object.entries(modules).map(([path, mod]) => {
      const parts = path.split('/')
      return [`${parts.at(-4)}/${parts.at(-2)}`, mod.default]
    }),
  )
}

/**
 * A session counts only when its task is done. A scenario holds when it passes
 * in every counted session and at least two sessions counted.
 */
export function scenarioVerdicts(sessions: Session[]): ScenarioVerdict[] {
  const rows = new Map<string, ScenarioVerdict>()
  for (const session of sessions) {
    for (const result of session.scenarios) {
      if (result.scenario === TASK_DONE) continue
      const row = rows.get(result.scenario) ?? {
        scenario: result.scenario,
        cases: [],
        passed: 0,
        counted: 0,
        holds: false,
        sessions: [],
        failures: [],
      }
      row.sessions.push({ session: session.session, passed: result.passed, counted: session.taskDone })
      if (!row.cases.includes(session.case)) row.cases.push(session.case)
      if (session.taskDone) {
        row.counted += 1
        if (result.passed) row.passed += 1
        else
          row.failures.push({
            session: session.session,
            details: result.predicates.filter((p) => !p.passed).map((p) => `${p.predicate}: ${p.detail}`),
          })
      }
      rows.set(result.scenario, row)
    }
  }
  for (const row of rows.values()) row.holds = row.counted >= 2 && row.passed === row.counted
  return [...rows.values()].sort(
    (a, b) => Number(b.holds) - Number(a.holds) || b.passed - a.passed || a.scenario.localeCompare(b.scenario),
  )
}
