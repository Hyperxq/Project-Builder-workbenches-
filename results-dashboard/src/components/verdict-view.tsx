import { useMemo } from 'react'
import type { WorkbenchMeta } from '../lib/results'
import type { ScenarioVerdict, Session } from '../lib/verdicts'
import { loadFindings, scenarioVerdicts } from '../lib/verdicts'

function SessionDots({ row }: { row: ScenarioVerdict }) {
  return (
    <span className="verdict-dots" role="img" aria-label={`${row.passed} of ${row.counted} sessions did it`}>
      {row.sessions.map((session) => (
        <span
          key={session.session}
          className={`verdict-dot ${!session.counted ? '' : session.passed ? 'verdict-dot--pass' : 'verdict-dot--fail'}`}
          title={`${session.session}: ${!session.counted ? 'task not done, not counted' : session.passed ? 'did it' : 'did not'}`}
        />
      ))}
      <span className="verdict-score">
        {row.passed}/{row.counted}
      </span>
    </span>
  )
}

function Behavior({ row, plain, observed }: { row: ScenarioVerdict; plain?: string; observed?: string }) {
  return (
    <li className="verdict-behavior">
      <div>
        <p className="verdict-behavior__plain">{plain ?? row.scenario}</p>
        <p className="verdict-behavior__id">
          {row.scenario} · {row.cases.join(', ')}
        </p>
        {observed && <p className="verdict-behavior__observed">{observed}</p>}
        {row.failures.length > 0 && (
          <details className="verdict-behavior__detail">
            <summary>Checker detail</summary>
            {row.failures.map((failure) => (
              <small key={failure.session}>
                {failure.session}: {failure.details.join('; ')}
              </small>
            ))}
          </details>
        )}
      </div>
      <SessionDots row={row} />
    </li>
  )
}

export function VerdictView({ name, meta, sessions }: { name: string; meta?: WorkbenchMeta; sessions: Session[] }) {
  const date = sessions.map((session) => session.date).sort().at(-1) ?? ''
  const latest = sessions.filter((session) => session.date === date)
  const rows = scenarioVerdicts(latest)
  const findings = useMemo(() => loadFindings(), []).get(`${name}/${date}`)
  const study = meta?.study
  const holding = rows.filter((row) => row.holds)
  const failing = rows.filter((row) => !row.holds)
  const counted = latest.filter((session) => session.taskDone).length
  const sessionsPerCase = latest.length / new Set(latest.map((session) => session.case)).size

  const group = (title: string, list: ScenarioVerdict[]) =>
    list.length > 0 && (
      <>
        <h3 className="verdict-group">
          {title} <span>{list.length}</span>
        </h3>
        <ul className="verdict-list">
          {list.map((row) => (
            <Behavior
              key={row.scenario}
              row={row}
              plain={study?.scenarios[row.scenario]}
              observed={findings?.observed[row.scenario]}
            />
          ))}
        </ul>
      </>
    )

  return (
    <article className="decision-view" aria-labelledby="verdict-title">
      <section className="lab-notebook">
        <header className="lab-notebook__header">
          <div>
            <p className="eyebrow">Observational study · {name}</p>
            <h1 id="verdict-title">{meta?.title ?? name}</h1>
            <p className="lab-registered">Behaviors and checks registered before the runs · run of {date}</p>
          </div>
        </header>
        <ol className="lab-steps">
          <li>
            <h2>Question</h2>
            <p className="lab-hypothesis">{study?.question ?? meta?.proves}</p>
            {study?.why && <p className="verdict-why">{study.why}</p>}
          </li>
          <li>
            <h2>How it was measured</h2>
            <dl className="lab-conditions">
              {study && (
                <>
                  <div>
                    <dt>Setup</dt>
                    <dd>{study.setup}</dd>
                  </div>
                  <div>
                    <dt>Agent</dt>
                    <dd>{study.agent}</dd>
                  </div>
                  <div>
                    <dt>Checked by</dt>
                    <dd>{study.checker}</dd>
                  </div>
                </>
              )}
              <div>
                <dt>A behavior holds when</dt>
                <dd>
                  The agent did it in every session that finished its task, and at least two sessions finished.
                  <span>
                    {latest.length} sessions · {counted} finished their task
                  </span>
                </dd>
              </div>
            </dl>
          </li>
          <li>
            <h2>Answer</h2>
            <p
              className={`lab-status lab-status--${holding.length === rows.length ? 'supported' : 'refuted'}`}
              role="status"
            >
              <strong>
                {holding.length} of {rows.length} hold
              </strong>
              {findings?.summary && <span>{findings.summary}</span>}
            </p>
          </li>
          <li>
            <h2>Behavior by behavior</h2>
            <p className="verdict-legend">
              Each dot is one of the {sessionsPerCase} sessions:
              <span className="verdict-dot verdict-dot--pass" /> did it
              <span className="verdict-dot verdict-dot--fail" /> did not
            </p>
            {group('Holds', holding)}
            {group('Does not hold', failing)}
          </li>
        </ol>
      </section>
    </article>
  )
}
