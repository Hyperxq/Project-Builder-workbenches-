import { useState } from 'react'
import type { QuestionCard } from '../lib/questions'
import { countLabel, routeHref, statusOf, STUDY_LABEL, studyType, versionChip } from '../lib/questions'

const STEPS = [
  { name: 'Scenario', text: 'A coding task an agent performs, the same in every run.' },
  { name: 'Hypothesis', text: 'A measurable prediction, registered before the paid runs.' },
  { name: 'Data', text: 'The scorecard of every run: cost, time, tokens and quality gates.' },
  { name: 'Verdict', text: 'Computed from the scorecards against the prediction, never written by hand.' },
  { name: 'Rerun', text: 'When a result shapes a release, the same tasks run again on a newer CLI and SDK.' },
]

type Filter = 'all' | 'supported' | 'refuted' | 'measured'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'supported', label: 'Supported' },
  { id: 'refuted', label: 'Not supported' },
  { id: 'measured', label: 'Observations' },
]

const matches = (card: QuestionCard, filter: Filter) =>
  filter === 'all' || (filter === 'measured' ? studyType(card) === 'observation' : card.status === filter)

const GROUPS = [
  {
    type: 'test',
    title: 'Hypothesis tests',
    lead: 'A prediction with a threshold, registered before the runs. The scorecards decide whether it is supported.',
  },
  {
    type: 'observation',
    title: 'Observations',
    lead: 'What changes when the agent works with Project Builder, measured with no pass or fail threshold. They report what happened and give no verdict.',
  },
] as const

function Card({ card }: { card: QuestionCard }) {
  const status = statusOf(card)
  const type = studyType(card)
  return (
    <li>
      <a className={`q-card q-card--${type}`} href={routeHref(card.name)}>
        <span className={`study-tag study-tag--${type}`}>{STUDY_LABEL[type]}</span>
        <span className="q-card__top">
          <span className="mono-label">
            WB{card.number} · {countLabel(card)}
          </span>
          {(card.kind === 'hypothesis' || card.latestPhase) && (
            <span className="version-chip">{versionChip(card.versionRange)}</span>
          )}
        </span>
        <strong className="q-card__question">{card.question}</strong>
        {card.kind === 'hypothesis' && card.latest && (
          <span className="q-card__hypothesis">
            <span className="mono-label">Latest hypothesis</span>
            {card.latest.experiment.hypothesis}
          </span>
        )}
        {card.kind !== 'hypothesis' && card.latestPhase && (
          <span className="q-card__hypothesis">
            <span className="mono-label">Expected before the runs, no threshold</span>
            {card.latestPhase.expected}
          </span>
        )}
        {card.kind === 'measured' && !card.latestPhase && (
          <span className="q-card__note">No hypothesis registered: the runs measure and report.</span>
        )}
        <span className="q-card__result">
          {card.headline && <span className={`q-card__number tone--${status.tone}`}>{card.headline.text}</span>}
          <span className={`status-label tone--${status.tone}`}>{status.label}</span>
        </span>
        <span className="q-card__footer">{card.title}</span>
      </a>
    </li>
  )
}

function Bolt() {
  return (
    <svg className="bolt" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path d="M13.5 2 4 13.5h6.5L9.5 22 20 9.5h-6.6L13.5 2Z" fill="currentColor" />
    </svg>
  )
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <a className="site-header__brand" href={routeHref()}>
        <Bolt />
        Project Builder workbenches
      </a>
    </header>
  )
}

export function QuestionMenu({ cards }: { cards: QuestionCard[] }) {
  const [filter, setFilter] = useState<Filter>('all')
  const visible = cards.filter((card) => matches(card, filter))

  return (
    <main className="page" id="main" tabIndex={-1}>
      <section className="menu-intro">
        <h1>Each card is a question we tested, with what we expected written before the runs.</h1>
        <p className="lead">
          A workbench puts one question about Project Builder to a coding agent. Each experiment on that question
          states a prediction first, then the runs measure it, and the verdict is computed from the recorded
          scorecards. Every experiment lists the CLI and SDK versions it ran on, when they were recorded.
        </p>
      </section>

      <ol className="steps" aria-label="How a question is tested">
        {STEPS.map((step, index) => (
          <li key={step.name} className={`step step--${step.name.toLowerCase()}`}>
            <span className="mono-label">{String(index + 1).padStart(2, '0')}</span>
            <strong>{step.name}</strong>
            <span>{step.text}</span>
          </li>
        ))}
      </ol>

      <div className="filters" role="group" aria-label="Filter by latest result">
        {FILTERS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className="filter-chip"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {visible.length ? (
        GROUPS.map((group) => {
          const cards = visible.filter((card) => studyType(card) === group.type)
          return (
            cards.length > 0 && (
              <section key={group.type} className={`card-group card-group--${group.type}`} aria-labelledby={`group-${group.type}`}>
                <h2 id={`group-${group.type}`}>
                  {group.title} <span>{cards.length}</span>
                </h2>
                <p className="section-lead">{group.lead}</p>
                <ul className="card-grid">
                  {cards.map((card) => (
                    <Card key={card.name} card={card} />
                  ))}
                </ul>
              </section>
            )
          )
        })
      ) : (
        <p className="empty-note">No question matches this filter.</p>
      )}
    </main>
  )
}
