/**
 * One question per workbench: what the menu card and the detail page show.
 * Statuses come from evaluateExperiment and scenarioVerdicts; nothing here
 * scores a result on its own.
 */
import type { Criterion, Experiment, ExperimentResult, HypothesisStatus } from './experiments'
import { evaluateExperiment, latestExperiment } from './experiments'
import type { Phase, Run, WorkbenchMeta } from './results'
import type { Session } from './verdicts'
import { latestSessions, scenarioVerdicts } from './verdicts'

const REPO_URL = 'https://github.com/Project-Builder-Schematics/project-builder-experiments'

export const githubUrl = (workbench: string) => `${REPO_URL}/tree/main/${workbench}`

/** `readme` is a repo-relative path, for a workbench documented outside its own folder (wb01 lives in the root README). */
export const readmeUrl = (workbench: string, anchor?: string, readme = `${workbench}/README.md`) =>
  `${REPO_URL}/blob/main/${readme}${anchor ? `#${anchor}` : ''}`

export type Versions = Experiment['versions']

export function versionLabel(versions: Versions): string {
  const parts = [versions?.cli && `CLI ${versions.cli}`, versions?.sdk && `SDK ${versions.sdk}`].filter(Boolean)
  return parts.length ? parts.join(' · ') : 'not recorded'
}

export function versionRange(items: { versions?: Versions }[]): string {
  const recorded = items.map((e) => e.versions).filter((v) => v?.cli || v?.sdk)
  const first = recorded[0]
  const last = recorded.at(-1)
  if (first?.cli && last?.cli && first.cli !== last.cli) return `CLI ${first.cli} → ${last.cli}`
  return versionLabel(last)
}

export const STATUS_LABEL: Record<HypothesisStatus, string> = {
  supported: 'Supported',
  refuted: 'Not supported',
  inconclusive: 'Inconclusive',
  pending: 'Pending',
}

const METRIC_NAME: Record<Criterion['metric'], string> = {
  cost_usd: 'cost',
  wall_seconds: 'wall time',
  api_seconds: 'API time',
  tokens_all: 'tokens incl. cache',
}

export const criterionName = (criterion: Criterion) =>
  criterion.aggregate === 'sum'
    ? `total ${METRIC_NAME[criterion.metric]}`
    : `median ${METRIC_NAME[criterion.metric]} per run`

export const signedPct = (value: number) => {
  const sign = value > 0 ? '+' : value < 0 ? '−' : ''
  const digits = Math.abs(value) < 1 ? 2 : 0
  return `${sign}${Math.abs(value).toLocaleString('en-US', { maximumFractionDigits: digits })}%`
}

export type CardKind = 'hypothesis' | 'measured' | 'observational' | 'empty'

export interface QuestionCard {
  name: string
  number: string
  question: string
  title: string
  kind: CardKind
  experimentCount: number
  runCount: number
  latest?: { experiment: Experiment; result: ExperimentResult }
  latestPhase?: Phase
  status?: HypothesisStatus
  headline?: { changePct: number; text: string }
  versionRange: string
  scenarios?: { holding: number; total: number; date: string; sessions: number }
}

export function questionCard(
  name: string,
  meta: WorkbenchMeta | undefined,
  runs: Run[],
  sessions: Session[],
): QuestionCard {
  const experiments = meta?.experiments ?? []
  const experiment = latestExperiment(experiments, runs)
  const result = experiment && evaluateExperiment(experiment, runs)
  const largest = result?.criteria
    .filter((c) => c.changePct !== null)
    .sort((a, b) => Math.abs(b.changePct!) - Math.abs(a.changePct!))[0]
  const kind: CardKind = experiments.length
    ? 'hypothesis'
    : runs.length
      ? 'measured'
      : sessions.length
        ? 'observational'
        : 'empty'
  const card: QuestionCard = {
    name,
    number: name.match(/workbench-(\d+)/)?.[1] ?? '',
    question: meta?.question ?? meta?.title ?? name,
    title: meta?.title ?? name,
    kind,
    experimentCount: experiments.length,
    runCount: runs.length,
    versionRange: versionRange(experiments.length ? experiments : (meta?.phases ?? [])),
    latestPhase: meta?.phases?.at(-1),
  }
  if (experiment && result) {
    card.latest = { experiment, result }
    card.status = result.status
  }
  if (largest && result?.status !== 'pending') {
    card.headline = {
      changePct: largest.changePct!,
      text: `${signedPct(largest.changePct!)} ${criterionName(largest.criterion)}`,
    }
  }
  if (kind === 'observational') {
    const latest = latestSessions(sessions)
    const rows = scenarioVerdicts(latest)
    card.scenarios = {
      holding: rows.filter((row) => row.holds).length,
      total: rows.length,
      date: latest[0]?.date ?? '',
      sessions: latest.length,
    }
  }
  return card
}

export const versionChip = (label: string) => (label === 'not recorded' ? 'versions not recorded' : label)

export function countLabel(card: QuestionCard) {
  if (card.kind === 'hypothesis') return `${card.experimentCount} ${card.experimentCount === 1 ? 'experiment' : 'experiments'}`
  if (card.kind === 'measured') return `${card.runCount} recorded runs`
  if (card.kind === 'observational') return `${card.scenarios?.sessions ?? 0} sessions`
  return 'no data yet'
}

/** A test has a prediction with a threshold and a verdict; an observation measures what changes, with no threshold. */
export const studyType = (card: QuestionCard): 'test' | 'observation' =>
  card.kind === 'hypothesis' ? 'test' : 'observation'

export const STUDY_LABEL = { test: 'Hypothesis test', observation: 'Observation' } as const

export function statusOf(card: QuestionCard): { tone: string; label: string } {
  if (card.kind === 'observational' && card.scenarios)
    return { tone: 'observational', label: `${card.scenarios.holding} of ${card.scenarios.total} scenarios hold` }
  if (card.kind === 'measured') return { tone: 'pending', label: 'Measured' }
  if (card.status) return { tone: card.status, label: STATUS_LABEL[card.status] }
  return { tone: 'pending', label: 'No data yet' }
}

export type Route = { page: 'menu' } | { page: 'detail'; name: string }

export function parseRoute(hash: string, workbenches: string[]): Route {
  const name = hash.replace(/^#/, '')
  return workbenches.includes(name) ? { page: 'detail', name } : { page: 'menu' }
}

export const routeHref = (name?: string) => (name ? `#${name}` : '#')
