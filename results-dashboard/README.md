# results-dashboard

Static dashboard that shows each workbench as one question about Project
Builder, the experiments run on it, and what the scorecards say. It globs
`../workbench-*/workbench.json`, `../workbench-*/results/*/bench.json` and
`../workbench-*/results/*/*/verdict.json` at build time (`import.meta.glob`).
Design language: the Project Builder decks (`DESIGN.md`).

## Pages

The site uses hash routes because GitHub Pages serves no fallback page for
other paths:

- `#` or no hash: the menu. One card per workbench with its question, the
  latest hypothesis, the largest measured change of the latest experiment,
  its status and the range of CLI versions it ran on. Filters keep the cards
  whose latest result is supported, not supported, or measured only.
- `#<workbench-folder>`, for example `#workbench-06-pattern-recognition`: the
  detail page. It shows the question, links to the folder and README on
  GitHub, the commands to run the workbench, a chart of the latest result
  against its predicted threshold, a ledger of every experiment from oldest
  to newest, Daniel's take, and the raw data (sweeps, metrics, cost chart,
  agent notes and every run) in a closed section.

An unknown hash opens the menu.

## Fields in `workbench.json`

Every field below is optional, so older files still load.

- `question`: the question the workbench answers, shown as the card and page
  title. The `title` is used when it is missing.
- `run`: `{ "readme_anchor": "run-it", "commands": ["..."] }`. The detail page
  lists the commands with a copy button and links the README section named by
  `readme_anchor`. Add `"readme": "README.md"`, a path from the repository
  root, when the workbench is documented outside its own folder.
- `phases`: the runs of a descriptive study with no pass or fail threshold, oldest
  first: `{ "id", "title", "versions": { "cli", "sdk" }, "expected", "findings": ["..."], "source" }`.
  `expected` is what the phase was expected to show before its runs, `findings` copies
  what the source document reports, and `source` is a path from the repository root.
  The page shows them as Measured and computes no verdict.
- `takes`: `[{ "date": "2026-12-05", "text": "..." }]`, shown newest first
  under "Daniel's take". Only Daniel writes takes; the dashboard never
  generates them and shows an empty state when there are none.
- `versions` on an experiment: `{ "cli": "0.30.0", "sdk": "0.27.0" }`, the
  Project Builder versions it ran on. A missing value shows as "not
  recorded". The tests check that every recorded version looks like
  `x.y.z`.

## Observational workbenches

A workbench with one condition and no arms, such as workbench 08, records
no `bench.json`. Its checker writes one
`<workbench>/results/<date>/<session>/verdict.json` per session instead. For a
workbench with no scorecards and at least one verdict, the page shows the
latest date's verdict per scenario: passed sessions over counted sessions,
whether the scenario holds, and the failing predicates of each failing
session. A session counts only when its task done check passed. A scenario
holds when it passes in every counted session and at least two sessions
counted, as workbench 08's `PROTOCOL.md` registers.

The page reads as a lab notebook: question, how it was measured, answer, and
each behavior with one dot per session. The words come from two files the
experimenter writes. `workbench.json` `study` holds the question, why it
matters, the setup, the agent, the checker and each scenario as a plain
behavior. `results/<date>/findings.json` holds the summary of that run and,
per scenario, what the failing sessions did. The checker's predicate detail
stays one click away.

## Experiments

Each experiment is one row of the detail page's ledger: hypothesis,
versions, what the data showed, the computed verdict and, under
"Conditions", the variable, constants and cohorts. Experiments are declared in `<workbench>/workbench.json` under
`experiments`, ideally before their runs exist:

```json
{
  "id": "wb03-route-sonnet",
  "title": "Sub-agents on Sonnet 5.5 instead of Opus 5.5",
  "registered": "before-runs",
  "versions": { "cli": "0.9.11", "sdk": "0.12.0" },
  "hypothesis": "Pinning the sub-agents to Sonnet 5.5 costs at least 30% less, at no worse quality.",
  "variable": "The scout and mechanic sub-agents' model.",
  "constants": ["Orchestrator on claude-opus-5-5"],
  "treatment": { "label": "Sonnet sub-agents", "sweeps": ["wb03-v3-route-sonnet"], "expected_runs": 10 },
  "baseline": { "label": "Opus sub-agents", "sweeps": ["wb03-v3-sdk010"], "expected_runs": 10 },
  "prediction": {
    "combine": "all",
    "criteria": [{ "metric": "cost_usd", "aggregate": "sum", "max_change_pct": -30 }]
  }
}
```

- A cohort is a list of sweep IDs (legacy runs are `legacy:<model>`), with
  `arms` to keep only one arm; both arms are pooled when it is omitted.
- `metric` is `cost_usd`, `wall_seconds`, `api_seconds` or `tokens_all`
  (cache reads included); `aggregate` is `sum` or `median` per run. A
  criterion is met when `(treatment − baseline) ÷ baseline × 100` is at or
  below `max_change_pct`; `combine` says whether all or any must be met.
- The status is computed: **pending** until both cohorts have runs,
  **inconclusive** below `expected_runs` or with a metric missing,
  **refuted** (shown as "Not supported") when the treatment passes its gates less often, misses the
  prediction or fails a `recorded_checks` entry (a measurement taken
  outside the scorecards, such as review rounds, with its `source`), and
  **supported** otherwise.
- `interpretation` is shown beside the status and never changes it.
  `registered: "after-runs"` marks a hypothesis written once the results
  were known.

## Run

```bash
pnpm install
pnpm dev        # http://localhost:3020
```

New `bench.json` files live OUTSIDE the Vite root, so the dev server picks
them up on restart — not on hot reload. Restart `pnpm dev` after a benchmark
run.

## Deploy

Pushed to GitHub Pages on every push to `main` (`.github/workflows/pages.yml`).
Only `bench.json` scorecards are committed (the heavy run artifacts — agent
streams, gate logs — stay local), so the published page is always as fresh as
the last pushed scorecard.

## For agents: `llms.txt`

Every build also emits `llms.txt` at the site root
(https://project-builder-schematics.github.io/project-builder-experiments/llms.txt): plain
markdown with the latest experiment of each workbench under `## Latest` and
every earlier one under `## History`, each with its hypothesis, the status
`evaluateExperiment` computes, every predicted metric and the pass rates. It is
generated from the same `workbench.json` and `bench.json` files on each deploy,
so it is never edited by hand. `pnpm dev` serves it at `/llms.txt`. The latest
experiment of a workbench is the last one declared in its `workbench.json`
that has runs.

## Checks

```bash
pnpm typecheck && pnpm test:run && pnpm lint
```
