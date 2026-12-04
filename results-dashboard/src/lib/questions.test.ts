import { describe, expect, it } from 'vitest'
import type { Experiment } from './experiments'
import { latestExperiment } from './experiments'
import {
  countLabel,
  githubUrl,
  parseRoute,
  questionCard,
  readmeUrl,
  routeHref,
  statusOf,
  studyType,
  versionLabel,
  versionRange,
} from './questions'
import type { Arm, Run, WorkbenchMeta } from './results'
import { loadWorkbenchMeta } from './results'
import type { Session } from './verdicts'

const WB = 'workbench-06-pattern-recognition'

function run(arm: Arm, sweep: string, { cost = 1, wall = 100, stamp = '2026-10-28_10-00' } = {}): Run {
  return {
    workbench: WB,
    stamp,
    arm,
    batch: 1,
    model: 'claude-opus-5-5',
    bench: {
      date: '2026-10-28T10:00:00Z',
      arm,
      task: 'batch 1',
      agent: {
        model: 'claude-opus-5-5',
        exit_code: 0,
        wall_seconds: wall,
        api_seconds: wall / 2,
        num_turns: 10,
        tokens: { input_tokens: 1000, output_tokens: 0 },
        cost_usd: cost,
        session_id: 'x',
      },
      run: { sweep_id: sweep },
      definition_of_done: { first_attempt_pass: true, gates: [] },
      output: { files_created: 1, loc_delta: 1 },
    },
  }
}

const experiment = (id: string, sweep: string, overrides: Partial<Experiment> = {}): Experiment => ({
  id,
  title: `Experiment ${id}`,
  registered: 'before-runs',
  hypothesis: `Hypothesis ${id}`,
  variable: 'catalog',
  constants: ['model'],
  treatment: { label: 'With', sweeps: [sweep], arms: ['with-schematics'] },
  baseline: { label: 'Without', sweeps: [sweep], arms: ['without-schematics'] },
  prediction: {
    combine: 'all',
    criteria: [
      { metric: 'cost_usd', aggregate: 'sum', max_change_pct: -10 },
      { metric: 'wall_seconds', aggregate: 'median', max_change_pct: 0 },
    ],
  },
  ...overrides,
})

const meta = (overrides: Partial<WorkbenchMeta> = {}): WorkbenchMeta => ({
  title: 'Pattern recognition',
  about: 'about',
  proves: 'proves',
  ...overrides,
})

function session(name: string, date: string, taskDone: boolean, passed: boolean): Session {
  return {
    workbench: 'workbench-08-guidance-behavior',
    date,
    session: name,
    case: 'c1',
    taskDone,
    scenarios: [{ scenario: 'reads the guide', passed, predicates: [] }],
  }
}

describe('links', () => {
  it('points at the workbench folder and its README on GitHub', () => {
    expect(githubUrl(WB)).toBe(`https://github.com/Project-Builder-Schematics/project-builder-experiments/tree/main/${WB}`)
    expect(readmeUrl(WB)).toBe(`https://github.com/Project-Builder-Schematics/project-builder-experiments/blob/main/${WB}/README.md`)
    expect(readmeUrl(WB, 'run-it')).toBe(
      `https://github.com/Project-Builder-Schematics/project-builder-experiments/blob/main/${WB}/README.md#run-it`,
    )
    expect(readmeUrl(WB, 'workbench-01', 'README.md')).toBe(
      'https://github.com/Project-Builder-Schematics/project-builder-experiments/blob/main/README.md#workbench-01',
    )
  })
})

describe('versionLabel', () => {
  it('names the recorded CLI and SDK versions', () => {
    expect(versionLabel({ cli: '0.30.0', sdk: '0.27.0' })).toBe('CLI 0.30.0 · SDK 0.27.0')
    expect(versionLabel({ cli: '0.30.0' })).toBe('CLI 0.30.0')
    expect(versionLabel({ sdk: '0.27.0' })).toBe('SDK 0.27.0')
  })

  it('says not recorded when no version was recorded', () => {
    expect(versionLabel(undefined)).toBe('not recorded')
    expect(versionLabel({})).toBe('not recorded')
  })
})

describe('versionRange', () => {
  it('spans the first and the latest recorded CLI', () => {
    const experiments = [
      experiment('a', 's1'),
      experiment('b', 's1', { versions: { cli: '0.29.0', sdk: '0.27.0' } }),
      experiment('c', 's1', { versions: { cli: '0.30.0', sdk: '0.27.0' } }),
    ]
    expect(versionRange(experiments)).toBe('CLI 0.29.0 → 0.30.0')
  })

  it('shows one label when the CLI never changed', () => {
    const experiments = [
      experiment('a', 's1', { versions: { cli: '0.9.11', sdk: '0.3.1' } }),
      experiment('b', 's1', { versions: { cli: '0.9.11', sdk: '0.12.0' } }),
    ]
    expect(versionRange(experiments)).toBe('CLI 0.9.11 · SDK 0.12.0')
  })

  it('says not recorded when no experiment recorded a version', () => {
    expect(versionRange([experiment('a', 's1')])).toBe('not recorded')
    expect(versionRange([])).toBe('not recorded')
  })
})

describe('latestExperiment', () => {
  it('is the last experiment with runs, else the last declared', () => {
    const experiments = [experiment('a', 's1'), experiment('b', 's2'), experiment('c', 's3')]
    const runs = [run('with-schematics', 's2')]
    expect(latestExperiment(experiments, runs)?.id).toBe('b')
    expect(latestExperiment(experiments, [])?.id).toBe('c')
    expect(latestExperiment([], runs)).toBeUndefined()
  })
})

describe('questionCard', () => {
  it('summarises a measured workbench by its latest phase', () => {
    const phases = [
      { id: 'p2', title: 'Phase 2', versions: { cli: '0.29.0', sdk: '0.27.0' }, expected: 'Expected 2', findings: ['f'], source: 'README.md#results' },
      { id: 'p3', title: 'Phase 3', versions: { cli: '0.36.0', sdk: '0.27.0' }, expected: 'Expected 3', findings: ['f'], source: 'README.md#results' },
    ]
    const card = questionCard(WB, meta({ phases }), [run('with-schematics', 's1')], [])
    expect(card.kind).toBe('measured')
    expect(card.latestPhase?.id).toBe('p3')
    expect(card.versionRange).toBe('CLI 0.29.0 → 0.36.0')
  })

  it('gives an observational workbench its phase version and expectation', () => {
    const phases = [{ id: 'p', title: 'Study', versions: { cli: '0.34.1' }, expected: 'Rule', findings: ['f'], source: 'PROTOCOL.md' }]
    const card = questionCard(WB, meta({ phases }), [], [session('s1', '2026-12-04', true, true)])
    expect(card.kind).toBe('observational')
    expect(card.latestPhase?.expected).toBe('Rule')
    expect(card.versionRange).toBe('CLI 0.34.1')
  })

  it('uses the declared question, else the title', () => {
    expect(questionCard(WB, meta({ question: 'Does it help?' }), [], []).question).toBe('Does it help?')
    expect(questionCard(WB, meta(), [], []).question).toBe('Pattern recognition')
    expect(questionCard(WB, undefined, [], []).question).toBe(WB)
  })

  it('reads the number from the workbench name', () => {
    expect(questionCard(WB, meta(), [], []).number).toBe('06')
  })

  it('summarises a hypothesis workbench by its latest experiment', () => {
    const runs = [
      run('with-schematics', 's1', { cost: 6, wall: 100 }),
      run('without-schematics', 's1', { cost: 10, wall: 110 }),
      run('with-schematics', 's2', { cost: 9, wall: 50 }),
      run('without-schematics', 's2', { cost: 10, wall: 100 }),
    ]
    const experiments = [
      experiment('a', 's1', { versions: { cli: '0.29.0' } }),
      experiment('b', 's2', { versions: { cli: '0.30.0', sdk: '0.27.0' } }),
      experiment('c', 'not-run'),
    ]
    const card = questionCard(WB, meta({ experiments }), runs, [])
    expect(card.kind).toBe('hypothesis')
    expect(card.experimentCount).toBe(3)
    expect(card.latest?.experiment.id).toBe('b')
    expect(card.latest?.experiment.hypothesis).toBe('Hypothesis b')
    expect(card.status).toBe('supported')
    expect(card.versionRange).toBe('CLI 0.29.0 → 0.30.0')
    // cost −10%, wall −50%: the larger change wins.
    expect(card.headline).toEqual({ changePct: -50, text: '−50% median wall time per run' })
  })

  it('has no headline while the latest experiment is pending', () => {
    const card = questionCard(WB, meta({ experiments: [experiment('a', 's1')] }), [], [])
    expect(card.status).toBe('pending')
    expect(card.headline).toBeUndefined()
  })

  it('marks a workbench with runs and no experiments as measured', () => {
    const card = questionCard(WB, meta({ experiments: [] }), [run('with-schematics', 's1')], [])
    expect(card.kind).toBe('measured')
    expect(card.status).toBeUndefined()
    expect(card.runCount).toBe(1)
  })

  it('counts the holding scenarios of the latest date for an observational workbench', () => {
    const sessions = [
      session('old-1', '2026-12-01', true, false),
      session('new-1', '2026-12-04', true, true),
      session('new-2', '2026-12-04', true, true),
    ]
    const card = questionCard('workbench-08-guidance-behavior', meta(), [], sessions)
    expect(card.kind).toBe('observational')
    expect(card.scenarios).toEqual({ holding: 1, total: 1, date: '2026-12-04', sessions: 2 })
  })

  it('is empty with no experiments, runs or sessions', () => {
    expect(questionCard(WB, meta(), [], []).kind).toBe('empty')
  })
})

describe('card labels', () => {
  it('names a refuted hypothesis Not supported', () => {
    const runs = [run('with-schematics', 's1', { cost: 10 }), run('without-schematics', 's1', { cost: 10 })]
    const card = questionCard(WB, meta({ experiments: [experiment('a', 's1')] }), runs, [])
    expect(card.status).toBe('refuted')
    expect(statusOf(card)).toEqual({ tone: 'refuted', label: 'Not supported' })
    expect(countLabel(card)).toBe('1 experiment')
  })

  it('labels measured and observational workbenches', () => {
    const measured = questionCard(WB, meta(), [run('with-schematics', 's1'), run('without-schematics', 's1')], [])
    expect(statusOf(measured)).toEqual({ tone: 'pending', label: 'Measured' })
    expect(countLabel(measured)).toBe('2 recorded runs')
    const observed = questionCard(WB, meta(), [], [session('n1', '2026-12-04', true, true), session('n2', '2026-12-04', true, false)])
    expect(statusOf(observed).label).toBe('0 of 1 scenarios hold')
    expect(countLabel(observed)).toBe('2 sessions')
  })

  it('tells a hypothesis test from an observation', () => {
    const runs = [run('with-schematics', 's1'), run('without-schematics', 's1')]
    expect(studyType(questionCard(WB, meta({ experiments: [experiment('a', 's1')] }), runs, []))).toBe('test')
    expect(studyType(questionCard(WB, meta(), runs, []))).toBe('observation')
    expect(studyType(questionCard(WB, meta(), [], [session('n1', '2026-12-04', true, true)]))).toBe('observation')
  })
})

describe('routes', () => {
  const known = [WB, 'workbench-07-software-factory']

  it('opens the menu with no hash', () => {
    expect(parseRoute('', known)).toEqual({ page: 'menu' })
    expect(parseRoute('#', known)).toEqual({ page: 'menu' })
  })

  it('opens the detail page of a known workbench', () => {
    expect(parseRoute(`#${WB}`, known)).toEqual({ page: 'detail', name: WB })
  })

  it('falls back to the menu for an unknown workbench', () => {
    expect(parseRoute('#workbench-99-missing', known)).toEqual({ page: 'menu' })
  })

  it('builds the hash links', () => {
    expect(routeHref(WB)).toBe(`#${WB}`)
    expect(routeHref()).toBe('#')
  })
})

describe('declared workbench fields', () => {
  const declared = [...loadWorkbenchMeta()]

  it.each(declared.map(([workbench, wb]) => [workbench, wb] as const))('%s has well formed versions and run commands', (_name, wb) => {
    for (const exp of wb.experiments ?? []) {
      for (const value of Object.values(exp.versions ?? {})) expect(value).toMatch(/^\d+\.\d+\.\d+$/)
    }
    for (const command of wb.run?.commands ?? []) {
      expect(typeof command).toBe('string')
      expect(command.trim()).not.toBe('')
    }
    for (const phase of wb.phases ?? []) {
      for (const value of Object.values(phase.versions ?? {})) expect(value).toMatch(/^\d+\.\d+\.\d+$/)
      expect(phase.expected.trim()).not.toBe('')
      expect(phase.findings.length).toBeGreaterThan(0)
      expect(phase.source.trim()).not.toBe('')
    }
    for (const take of wb.takes ?? []) {
      expect(take.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(take.text.trim()).not.toBe('')
    }
  })
})
