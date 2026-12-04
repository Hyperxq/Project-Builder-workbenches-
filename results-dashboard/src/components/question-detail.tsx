import { useState } from 'react'
import type { Experiment, ExperimentResult } from '../lib/experiments'
import { evaluateExperiment } from '../lib/experiments'
import type { QuestionCard } from '../lib/questions'
import {
  countLabel,
  criterionName,
  githubUrl,
  readmeUrl,
  routeHref,
  signedPct,
  STATUS_LABEL,
  statusOf,
  STUDY_LABEL,
  studyType,
  versionChip,
  versionLabel,
} from '../lib/questions'
import type { Phase, Run, WorkbenchMeta } from '../lib/results'
import type { Session } from '../lib/verdicts'
import { Conditions, CriteriaTable } from './lab-notebook'
import { VerdictView } from './verdict-view'
import { WorkbenchSection } from './workbench-section'

function RunBox({ name, meta }: { name: string; meta?: WorkbenchMeta }) {
  const [copy, setCopy] = useState<'idle' | 'copied' | 'failed'>('idle')
  const run = meta?.run
  if (!run?.commands.length) return null
  const text = run.commands.join('\n')
  const onCopy = () => {
    navigator.clipboard
      .writeText(text)
      .then(() => setCopy('copied'))
      .catch(() => setCopy('failed'))
  }
  return (
    <section className="run-box" aria-labelledby="run-box-title">
      <div className="run-box__head">
        <h2 id="run-box-title">Run it yourself</h2>
        <button type="button" className="copy-button" onClick={onCopy}>
          {copy === 'copied' ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre>
        <code>{text}</code>
      </pre>
      <p className="run-box__note" role="status">
        {copy === 'failed' ? 'The browser refused the copy. Select the commands and copy them by hand. ' : ''}
        Run them from the workbench folder. Setup and prerequisites are in the{' '}
        <a href={readmeUrl(name, run.readme_anchor, run.readme)}>README</a>.
      </p>
    </section>
  )
}

function ResultChart({ experiment, result }: { experiment: Experiment; result: ExperimentResult }) {
  if (result.status === 'pending') {
    return (
      <section className="result-chart" aria-labelledby="result-title">
        <h2 id="result-title">Latest result</h2>
        <p className="hypothesis-box">{experiment.hypothesis}</p>
        <p className="empty-note">Pending: {result.reason.toLowerCase()}.</p>
      </section>
    )
  }
  const values = result.criteria.flatMap((c) => [Math.abs(c.changePct ?? 0), Math.abs(c.criterion.max_change_pct)])
  const scale = Math.max(10, ...values) * 1.1
  const position = (value: number) => `${50 + (value / scale) * 50}%`

  return (
    <section className="result-chart" aria-labelledby="result-title">
      <h2 id="result-title">Latest result</h2>
      <p className="mono-label">
        {experiment.id} · {versionChip(versionLabel(experiment.versions))}
      </p>
      <p className="hypothesis-box">{experiment.hypothesis}</p>
      <p className="result-chart__legend">
        Change of the treatment against the baseline. The dashed line is the predicted threshold; a bar left of it
        meets the prediction.
      </p>
      <ul className="bars">
        {result.criteria.map(({ criterion, changePct, met }) => (
          <li key={`${criterion.metric}-${criterion.aggregate}`} className="bar-row">
            <span className="bar-row__label">{criterionName(criterion)}</span>
            <span className="bar-track" aria-hidden="true">
              <span className="bar-zero" />
              {changePct !== null && (
                <span
                  className={`bar-fill ${met ? 'tone--supported' : 'tone--refuted'}`}
                  style={
                    changePct < 0
                      ? { left: position(changePct), right: '50%' }
                      : { left: '50%', right: `calc(100% - ${position(changePct)})` }
                  }
                />
              )}
              <span className="bar-threshold" style={{ left: position(criterion.max_change_pct) }}>
                <span>threshold</span>
              </span>
            </span>
            <span className={`bar-row__value ${met === null ? '' : met ? 'tone--supported' : 'tone--refuted'}`}>
              {changePct === null ? 'not captured' : signedPct(changePct)}
              <span className="bar-row__needs">needs ≤ {signedPct(criterion.max_change_pct)}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function LedgerRow({ experiment, runs, index }: { experiment: Experiment; runs: Run[]; index: number }) {
  const result = evaluateExperiment(experiment, runs)
  return (
    <li className={`ledger-row ${index > 0 ? 'ledger-row--rerun' : ''}`}>
      <div className="ledger-row__head">
        <span className="mono-label">{experiment.id}</span>
        <span className="version-chip">{versionChip(versionLabel(experiment.versions))}</span>
      </div>
      <h3>{experiment.title}</h3>
      <p className="ledger-row__registered">
        {experiment.registered === 'before-runs'
          ? 'Hypothesis registered before the runs'
          : 'Hypothesis written after the runs, so read the result with that in mind'}
      </p>
      <p className="hypothesis-box">{experiment.hypothesis}</p>
      <h4>What the data showed</h4>
      {result.status === 'pending' ? (
        <p className="empty-note">No runs recorded yet for one of the cohorts.</p>
      ) : (
        <CriteriaTable experiment={experiment} result={result} />
      )}
      <p className={`verdict-chip tone--${result.status}`}>
        <strong>{STATUS_LABEL[result.status]}</strong>
        <span>{result.reason}</span>
      </p>
      <details className="ledger-row__conditions">
        <summary>Conditions</summary>
        <Conditions experiment={experiment} runs={runs} />
        {experiment.interpretation && (
          <aside className="lab-interpretation" aria-label="Experimenter interpretation">
            <h5>Interpretation</h5>
            <p>{experiment.interpretation}</p>
            <small>Written by the experimenter. It does not change the status.</small>
          </aside>
        )}
      </details>
    </li>
  )
}

function PhaseRow({ phase, index }: { phase: Phase; index: number }) {
  const [path, anchor] = phase.source.split('#')
  return (
    <li className={`ledger-row ${index > 0 ? 'ledger-row--rerun' : ''}`}>
      <div className="ledger-row__head">
        <span className="mono-label">{phase.id}</span>
        <span className="version-chip">{versionChip(versionLabel(phase.versions))}</span>
      </div>
      <h3>{phase.title}</h3>
      <p className="ledger-row__registered">Expected before the runs, with no pass or fail threshold</p>
      <p className="hypothesis-box">{phase.expected}</p>
      <h4>What the runs showed</h4>
      <ul className="phase-findings">
        {phase.findings.map((finding) => (
          <li key={finding}>{finding}</li>
        ))}
      </ul>
      <p className="verdict-chip tone--pending">
        <strong>Measured</strong>
        <span>
          No verdict is computed for a descriptive study. Source:{' '}
          <a href={readmeUrl('', anchor, path)}>{path}</a>
        </span>
      </p>
    </li>
  )
}

function Phases({ phases }: { phases: Phase[] }) {
  return (
    <section className="ledger" aria-labelledby="phases-title">
      <h2 id="phases-title">Every phase of this study</h2>
      <p className="section-lead">Oldest first. A violet edge marks a later phase that ran on the same question.</p>
      <ol>
        {phases.map((phase, index) => (
          <PhaseRow key={phase.id} phase={phase} index={index} />
        ))}
      </ol>
    </section>
  )
}

function Takes({ meta }: { meta?: WorkbenchMeta }) {
  const takes = [...(meta?.takes ?? [])].sort((a, b) => b.date.localeCompare(a.date))
  return (
    <section className="takes" aria-labelledby="takes-title">
      <h2 id="takes-title">Daniel's take</h2>
      {takes.length ? (
        <ol>
          {takes.map((take) => (
            <li key={`${take.date}-${take.text.slice(0, 24)}`}>
              <p className="mono-label">
                <time dateTime={take.date}>{take.date}</time> · Daniel Ramirez
              </p>
              <p>{take.text}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="empty-note">No take yet. Daniel adds his view on this experiment here.</p>
      )}
    </section>
  )
}

export function QuestionDetail({
  card,
  meta,
  runs,
  sessions,
  workbenches,
}: {
  card: QuestionCard
  meta?: WorkbenchMeta
  runs: Run[]
  sessions: Session[]
  workbenches: string[]
}) {
  const status = statusOf(card)
  const experiments = meta?.experiments ?? []
  const phases = meta?.phases ?? []
  const latestVersion = card.latest
    ? versionLabel(card.latest.experiment.versions)
    : card.latestPhase && versionLabel(card.latestPhase.versions)
  const label = [
    `Workbench ${card.number}`,
    countLabel(card),
    latestVersion && latestVersion !== 'not recorded' ? `latest on ${latestVersion}` : undefined,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <main className="page detail" id="main" tabIndex={-1}>
      <a className="back-link" href={routeHref()}>
        ← All questions
      </a>
      <header className="detail-header">
        <p className="mono-label">{label}</p>
        <h1>{card.question}</h1>
        {meta?.about && <p className="lead">{meta.about}</p>}
        <div className="chips">
          <span className={`study-tag study-tag--${studyType(card)}`}>{STUDY_LABEL[studyType(card)]}</span>
          <span className={`status-chip tone--${status.tone}`}>{status.label}</span>
          {card.kind === 'hypothesis' && <span className="status-chip">{countLabel(card)}</span>}
        </div>
      </header>

      <nav className="links-row" aria-label="Source">
        <a href={githubUrl(card.name)}>View on GitHub</a>
        <a href={readmeUrl(card.name, undefined, meta?.run?.readme)}>README</a>
      </nav>
      <RunBox name={card.name} meta={meta} />

      {card.kind === 'observational' ? (
        <>
          <VerdictView name={card.name} meta={meta} sessions={sessions} />
          {phases.length > 0 && <Phases phases={phases} />}
        </>
      ) : card.kind === 'measured' && phases.length > 0 ? (
        <Phases phases={phases} />
      ) : (
        <>
          {card.latest && <ResultChart experiment={card.latest.experiment} result={card.latest.result} />}
          <section className="ledger" aria-labelledby="ledger-title">
            <h2 id="ledger-title">Every experiment on this question</h2>
            {experiments.length ? (
              <>
                <p className="section-lead">
                  Oldest first. A violet edge marks a rerun of the question after an earlier experiment.
                </p>
                <ol>
                  {experiments.map((experiment, index) => (
                    <LedgerRow key={experiment.id} experiment={experiment} runs={runs} index={index} />
                  ))}
                </ol>
              </>
            ) : (
              <p className="empty-note">No hypothesis registered for this workbench.</p>
            )}
          </section>
        </>
      )}

      <Takes meta={meta} />

      {card.kind !== 'observational' && runs.length > 0 && (
        <details className="raw-data">
          <summary>Raw data</summary>
          <WorkbenchSection
            name={card.name}
            runs={runs}
            sessions={sessions}
            meta={meta}
            availableWorkbenches={workbenches}
          />
        </details>
      )}
    </main>
  )
}
