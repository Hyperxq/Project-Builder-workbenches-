import { describe, expect, it } from 'vitest'
import type { VerdictFile } from './verdicts'
import { parseSession, scenarioVerdicts } from './verdicts'

const PATH = '../../../workbench-08-guidance-behavior/results/2026-12-04'

function verdict(caseName: string, taskDone: boolean, scenarios: Record<string, boolean>): VerdictFile {
  return {
    case: caseName,
    task_done: taskDone,
    scenarios: [
      ...Object.entries(scenarios).map(([scenario, passed]) => ({
        scenario,
        passed,
        predicates: [{ predicate: 'p', args: [], passed, detail: passed ? 'ok' : 'missing' }],
      })),
      { scenario: 'task done (not a rule)', passed: taskDone, predicates: [] },
    ],
  }
}

const session = (name: string, file: VerdictFile) => {
  const parsed = parseSession(`${PATH}/${name}/verdict.json`, file)
  if (!parsed) throw new Error('not a session')
  return parsed
}

describe('parseSession', () => {
  it('reads the workbench, date and session from the path', () => {
    expect(session('a6-first-time-1', verdict('a6-first-time', true, {}))).toMatchObject({
      workbench: 'workbench-08-guidance-behavior',
      date: '2026-12-04',
      session: 'a6-first-time-1',
      case: 'a6-first-time',
      taskDone: true,
    })
  })

  it('ignores a path that is not results/<date>/<session>/verdict.json', () => {
    expect(parseSession('../../../workbench-08/results/verdict.json', verdict('x', true, {}))).toBeNull()
  })
})

describe('scenarioVerdicts', () => {
  it('holds when every counted session passes and at least two counted', () => {
    const [row] = scenarioVerdicts([
      session('c-1', verdict('c', true, { S: true })),
      session('c-2', verdict('c', true, { S: true })),
    ])
    expect(row).toMatchObject({ scenario: 'S', cases: ['c'], passed: 2, counted: 2, holds: true })
  })

  it('does not hold when one counted session fails, and names its failing predicate', () => {
    const [row] = scenarioVerdicts([
      session('c-1', verdict('c', true, { S: true })),
      session('c-2', verdict('c', true, { S: false })),
      session('c-3', verdict('c', true, { S: true })),
    ])
    expect(row).toMatchObject({ passed: 2, counted: 3, holds: false })
    expect(row.failures).toEqual([{ session: 'c-2', details: ['p: missing'] }])
  })

  it('does not count a session whose task is not done', () => {
    const [row] = scenarioVerdicts([
      session('c-1', verdict('c', true, { S: true })),
      session('c-2', verdict('c', false, { S: false })),
    ])
    expect(row).toMatchObject({ passed: 1, counted: 1, holds: false })
    expect(row.sessions).toEqual([
      { session: 'c-1', passed: true, counted: true },
      { session: 'c-2', passed: false, counted: false },
    ])
  })

  it('leaves out the task done check and lists holding scenarios first', () => {
    const rows = scenarioVerdicts([
      session('a-1', verdict('a', true, { Fails: false, Holds: true })),
      session('a-2', verdict('a', true, { Fails: false, Holds: true })),
    ])
    expect(rows.map((row) => row.scenario)).toEqual(['Holds', 'Fails'])
  })
})
