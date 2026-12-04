import type { WorkbenchMeta } from '../lib/results'
import type { Session } from '../lib/verdicts'
import { scenarioVerdicts } from '../lib/verdicts'

export function VerdictView({ name, meta, sessions }: { name: string; meta?: WorkbenchMeta; sessions: Session[] }) {
  const date = sessions.map((session) => session.date).sort().at(-1) ?? ''
  const latest = sessions.filter((session) => session.date === date)
  const rows = scenarioVerdicts(latest)
  const counted = latest.filter((session) => session.taskDone).length
  const holding = rows.filter((row) => row.holds).length

  return (
    <article className="decision-view" aria-labelledby="verdict-title">
      <section className="lab-notebook verdict-intro">
        <p className="eyebrow">{name}</p>
        <h1 id="verdict-title">{meta?.title ?? name}</h1>
        {meta?.about && <p>{meta.about}</p>}
        {meta?.proves && <p>{meta.proves}</p>}
        <p>
          Run of {date}: {latest.length} sessions, {counted} with the task done. {holding} of {rows.length}{' '}
          scenarios hold. A scenario holds when it passes in every session whose task is done, and at least two
          such sessions exist.
        </p>
      </section>

      <div className="table-scroll">
        <table className="evidence-table">
          <caption className="sr-only">Verdict per scenario in the latest run</caption>
          <thead>
            <tr>
              <th scope="col">Scenario</th>
              <th scope="col">Case</th>
              <th scope="col">Passed</th>
              <th scope="col">Holds</th>
              <th scope="col">Failing sessions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.scenario}>
                <th scope="row">{row.scenario}</th>
                <td>{row.cases.join(', ')}</td>
                <td>
                  {row.passed}/{row.counted}
                </td>
                <td>{row.holds ? 'yes' : 'no'}</td>
                <td>
                  {row.failures.map((failure) => (
                    <small key={failure.session}>
                      {failure.session}: {failure.details.join('; ')}
                    </small>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  )
}
