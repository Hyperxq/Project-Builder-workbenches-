import { useEffect, useMemo, useState } from 'react'
import leoUrl from './assets/leo.webp'
import { QuestionDetail } from './components/question-detail'
import { QuestionMenu, SiteHeader } from './components/question-menu'
import { parseRoute, questionCard } from './lib/questions'
import { groupByWorkbench, loadRuns, loadWorkbenchMeta } from './lib/results'
import { loadSessions } from './lib/verdicts'

// Hash routes only: GitHub Pages serves no SPA fallback for other paths.
function useHash() {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const onChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return hash
}

export default function App() {
  const runs = useMemo(() => loadRuns(), [])
  const meta = useMemo(() => loadWorkbenchMeta(), [])
  const runsByWorkbench = useMemo(() => groupByWorkbench(runs), [runs])
  const sessions = useMemo(() => loadSessions(), [])
  const workbenches = useMemo(
    () => [...new Set([...meta.keys(), ...runsByWorkbench.keys()])].sort(),
    [meta, runsByWorkbench],
  )
  const cards = useMemo(
    () =>
      workbenches.map((name) =>
        questionCard(
          name,
          meta.get(name),
          runsByWorkbench.get(name) ?? [],
          sessions.filter((session) => session.workbench === name),
        ),
      ),
    [workbenches, meta, runsByWorkbench, sessions],
  )
  const hash = useHash()
  const route = parseRoute(hash, workbenches)
  const card = route.page === 'detail' ? cards.find((candidate) => candidate.name === route.name) : undefined

  useEffect(() => {
    window.scrollTo(0, 0)
    document.getElementById('main')?.focus({ preventScroll: true })
    document.title = card ? `${card.question} · Project Builder workbenches` : 'Project Builder workbenches'
  }, [card])

  if (workbenches.length === 0) {
    return (
      <main className="empty-state">
        <img className="empty-state__leo" src={leoUrl} alt="Leo, the workbench guide" />
        <h1>No measured results yet</h1>
        <p>Run a workbench scorecard and refresh this page.</p>
      </main>
    )
  }

  return (
    <>
      <SiteHeader />
      {card ? (
        <QuestionDetail
          key={card.name}
          card={card}
          meta={meta.get(card.name)}
          runs={runsByWorkbench.get(card.name) ?? []}
          sessions={sessions.filter((session) => session.workbench === card.name)}
          workbenches={workbenches}
        />
      ) : (
        <QuestionMenu cards={cards} />
      )}
    </>
  )
}
