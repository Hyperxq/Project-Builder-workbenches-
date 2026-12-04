import type { Criterion, Experiment, ExperimentResult } from '../lib/experiments'
import { cohortRuns } from '../lib/experiments'
import { signedPct } from '../lib/questions'
import type { Run } from '../lib/results'

const METRIC_LABEL: Record<Criterion['metric'], string> = {
  cost_usd: 'Cost',
  wall_seconds: 'Wall time',
  api_seconds: 'API time',
  tokens_all: 'Tokens incl. cache',
}

const formatMetric = (metric: Criterion['metric'], value: number | null) => {
  if (value === null) return 'Not captured'
  if (metric === 'cost_usd') return `$${value.toFixed(2)}`
  if (metric === 'tokens_all') return `${Math.round(value / 1000).toLocaleString('en-US')}k`
  return `${Math.round(value)} s`
}

const percent = (value: number | null) => (value === null ? '—' : `${Math.round(value * 100)}%`)

export function Conditions({ experiment, runs }: { experiment: Experiment; runs: Run[] }) {
  const cohorts = [experiment.treatment, experiment.baseline].map((cohort) => {
    const selected = cohortRuns(runs, cohort)
    return {
      cohort,
      count: selected.length,
      models: [...new Set(selected.map((run) => run.model))],
    }
  })
  return (
    <dl className="lab-conditions">
      <div>
        <dt>Variable</dt>
        <dd>{experiment.variable}</dd>
      </div>
      <div>
        <dt>Held constant</dt>
        <dd>
          <ul>
            {experiment.constants.map((constant) => (
              <li key={constant}>{constant}</li>
            ))}
          </ul>
        </dd>
      </div>
      {cohorts.map(({ cohort, count, models }, index) => (
        <div key={cohort.label}>
          <dt>{index === 0 ? 'Treatment' : 'Baseline'}</dt>
          <dd>
            {cohort.label}
            <span>
              {count}
              {cohort.expected_runs ? ` of ${cohort.expected_runs}` : ''} runs · {cohort.sweeps.join(', ')}
              {models.length > 0 && ` · ${models.join(', ')}`}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  )
}

export function CriteriaTable({ experiment, result }: { experiment: Experiment; result: ExperimentResult }) {
  return (
    <>
      <div className="table-scroll">
        <table className="lab-criteria">
          <caption className="sr-only">Predicted change against the measured change</caption>
          <thead>
            <tr>
              <th scope="col">Criterion</th>
              <th scope="col">{experiment.treatment.label}</th>
              <th scope="col">{experiment.baseline.label}</th>
              <th scope="col">Change</th>
              <th scope="col">Predicted</th>
            </tr>
          </thead>
          <tbody>
            {result.criteria.map(({ criterion, treatment, baseline, changePct, met }) => (
              <tr key={`${criterion.metric}-${criterion.aggregate}`}>
                <th scope="row">
                  {METRIC_LABEL[criterion.metric]} <small>{criterion.aggregate === 'sum' ? 'total' : 'median per run'}</small>
                </th>
                <td>{result.status === 'pending' ? '—' : formatMetric(criterion.metric, treatment)}</td>
                <td>{result.status === 'pending' ? '—' : formatMetric(criterion.metric, baseline)}</td>
                <td className={met === null ? undefined : met ? 'lab-met' : 'lab-missed'}>
                  {changePct === null ? '—' : signedPct(changePct)}
                  {met !== null && <span className="sr-only">{met ? ', met' : ', missed'}</span>}
                </td>
                <td>{criterion.max_change_pct === 0 ? 'no higher' : `${signedPct(criterion.max_change_pct)} or better`}</td>
              </tr>
            ))}
            <tr>
              <th scope="row">
                Quality gates <small>pass rate, first attempt</small>
              </th>
              <td>{percent(result.quality.treatmentPassRate)}</td>
              <td>{percent(result.quality.baselinePassRate)}</td>
              <td className={result.quality.met === null ? undefined : result.quality.met ? 'lab-met' : 'lab-missed'}>
                {result.quality.met === null ? '—' : result.quality.met ? 'no worse' : 'worse'}
              </td>
              <td>no worse</td>
            </tr>
            {experiment.recorded_checks?.map((check) => (
              <tr key={check.criterion}>
                <th scope="row">
                  {check.criterion} <small>recorded in {check.source}</small>
                </th>
                <td colSpan={2}>Measured outside the scorecards</td>
                <td className={check.outcome === 'pass' ? 'lab-met' : 'lab-missed'}>{check.outcome}</td>
                <td>pass</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="lab-rule">
        {experiment.prediction.criteria.length > 1 &&
          (experiment.prediction.combine === 'all' ? 'Every criterion must be met. ' : 'One criterion is enough. ')}
        Change is (treatment − baseline) ÷ baseline, computed from the scorecards.
      </p>
    </>
  )
}
