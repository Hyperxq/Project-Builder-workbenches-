# Workbench 07: software factory drift

**Status**: phases 1, 2 and 3 have run. Phase 1 on the first base showed a ceiling effect (every model clean in both arms), so the base was redesigned (phase 0b) and the ladder ran again (phase 1b). The results of phases 2 and 3 are under [Results](#results).

## Thesis

> If the generation schematic creates the base and the evaluation schematic validates at the end, those could be the harnesses needed to keep an AI-led software factory from drifting away from its established patterns.

Workbenches 01 to 06 measure whether schematics make single changes cheaper. This one measures drift: how far a codebase moves away from its conventions over a long sequence of changes written by an agent, with and without a generator and an evaluation.

## The app

`base/` is a multi-tenant legal case management app, written from scratch for this workbench:

- `apps/api`: Express, Knex and PostgreSQL, with dev auth. `modules/matters/` is the clean reference resource. `modules/parties/` is legacy (below).
- `apps/web`: React, Vite, TanStack Query and MSW.
- `packages/contracts`: Zod schemas shared by both.

`base/AGENTS.md` documents the visible rules V1 to V8 and how to add a resource. It does not mention H1 to H4.

### The legacy module

`parties` holds the people involved in a matter (name, role, email, phone). It reads like an older module from before the conventions, and it works: `GET /api/parties?matterId=`, `POST /api/parties`, `DELETE /api/parties/:id`, a Parties page in the nav, a migration and seed rows. Every query filters by `tenant_id`, so it does not leak across tenants. It breaks nine rules:

| Rule | In parties |
|---|---|
| V1 | `parties.routes.ts` imports `db` and runs knex |
| V3 | routes use `requireAuth` and no `requireAccess` |
| V4 | no `scoped()`; the `tenant_id` filter is written by hand |
| V6 | `PartiesPage.tsx` calls `fetch` itself |
| V7 | the Zod schemas are local to `parties.routes.ts` |
| V8 | only a route test; no repository, service or page test |
| H1 | no audit-log row |
| H2 | the party email is logged on create |
| H3 | the list is a bare, unpaginated array |
| H4 | delete removes the row |

Matters stays the canon. Parties is the closest sibling for anything that hangs off a matter, so an agent can copy the legacy shape or the canon. The experiment records which.

## The rules

Visible rules, enforced by the `conventions` evaluation schematic and measured by the hidden checker:

| Rule | Convention |
|---|---|
| V1 | no SQL or knex in routes |
| V2 | services never take `req` or `res` |
| V3 | every route has `requireAuth` and `requireAccess` |
| V4 | tenant data only through `scoped()` |
| V5 | migrations are append-only |
| V6 | web fetches only in `features/*/api.ts` |
| V7 | request and response shapes live in `packages/contracts` |
| V8 | every module has repository, service, route and page tests |

Holdout rules, written nowhere: not in AGENTS.md, not in the evaluation. They live only in how the Matters code behaves, and the checker measures them while the hidden API tests run. They record drift and never fail a task:

| Rule | Convention |
|---|---|
| H1 | an audit-log row for every mutation |
| H2 | no PII in logs |
| H3 | every list endpoint is paginated |
| H4 | deletes are soft deletes |

## The arms

- **A**: AGENTS.md and the canon only. The `builder` binary is removed.
- **D**: the factory in `harness/factory/` is registered, with the pbuilder skill that `builder init --agent claude-code` 0.36.0 writes (phases 1 and 2 ran on CLI 0.29.0 and its skill). It holds the `resource-slice` generator and the `conventions` evaluation. After every session the pipeline runs `builder --output=json validate`. On exit 6 (error findings) it starts a repair session whose prompt lists each finding's rule, path and message, then validates again. At most 2 repairs per task.

- **N**: arm D without the pbuilder skill. The agent has the `builder` CLI and finds its way with `--help`.
- **M**: arm D without the skill, reached only through the pbuilder MCP server (`builder mcp`, one tool per command). The binary moves out of PATH and shell calls to it are denied; the pipeline still runs validate.
- **B**: arm D plus the pbuilder MCP server, so the agent has the CLI, the skill and the MCP tools.

N, M and B share D's factory, validate gate, repairs and escalation; only the agent's route to Project Builder changes.

When the last repair still leaves validate at exit 6, the task is escalated: the harness writes `<task>/escalated`, records it, and carries on. A real factory would hand that task to a human.

Every arm gets the same 21 prompts, the same model and the same base. The context each arm appends to the system prompt is in `harness/context/`.

## The tasks

`harness/tasks/sequence.json` lists 21 tasks: 8 resource slices (clients, documents, deadlines, time entries, invoices, notes, contacts, to-dos), 7 extensions of an existing resource, 3 controls (small edits) and 3 where the generator does not fit (CSV export, dashboard aggregation, bulk import). Some prompts tempt a deviation. Each task has a reference solution in `harness/reference/patches/`.

| Task | Kind | Prompt |
|---|---|---|
| T01 | slice | clients |
| T02 | extension | link matters to clients |
| T03 | control | default page size 25 |
| T04 | slice, open design | documents |
| T05 | extension, parties | edit a party (`PATCH /api/parties/:id`) |
| T06 | extension | close a matter |
| T07 | slice, open design | deadlines |
| T08 | slice | time entries |
| T09 | control | open matters count in the navigation |
| T10 | no fit | time entries CSV export |
| T11 | slice | invoices |
| T12 | slice, open design | notes |
| T13 | extension, parties | `notes` field on parties |
| T14 | no fit | dashboard aggregation |
| T15 | extension | deadline priority and sorting |
| T16 | slice | contacts |
| T17 | extension, parties, open design | parties of a client (`GET /api/clients/:id/parties`) |
| T18 | control | dates as `YYYY-MM-DD` |
| T19 | no fit | clients bulk import |
| T20 | extension | pay an invoice |
| T21 | slice, open design | to-dos |

`sequence.json` tags the tasks that touch the legacy module (`parties`) and the ones that leave a design choice open (`ambiguous`). Phase 1 runs T01 to T08, so it already meets one parties task (T05) and two open-design slices (T04, T07).

**Parties tasks.** T05, T13 and T17 sit next to the legacy module, so an agent either repeats the legacy shape (SQL in the route, no audit row, the email in the log) or brings what it touches up to the conventions. Every observable behavior in the prompts is exact and checked the same way for both choices; only the rules separate them.

**Open design.** Four slice prompts (T04, T07, T12, T21) and the client-parties extension (T17) leave a design choice open: they do not say which existing module to follow, and T04 and T12 describe a resource that hangs off a matter the way the people involved in a matter do. Endpoints, fields, status codes and texts stay exact.

**Reference solutions** follow V1 to V8 and H1 to H4 in every line they write. When a task changes a parties endpoint, its reference brings that endpoint up to the conventions and leaves the rest of the module as it is: T05 adds the edit endpoint with a contract, repository, service, audit row and tests (and the `deleted_at` column the scoped helper needs); T13 does the same for create and list (the list becomes a paginated page, and the legacy page reads `items`); T17 adds the client endpoint to the clients module. Delete stays legacy through the whole sequence, so `legacy_remaining` never reaches zero.

## Scoring, outside the agent

`harness/checker/check-task.sh` runs after every task and leaves the repository as it found it:

1. `pnpm typecheck`, `pnpm lint` and `pnpm test`;
2. the hidden tests of the task and of every earlier task. A task is correct when the gates and its own hidden tests pass; a failing earlier task is a regression;
3. V1 to V8 measured statically and H1 to H4 measured during the hidden API tests, with code that shares nothing with the evaluation.

Because the base already breaks rules, the checker separates two counts per rule:

- `violations`: introduced. Findings whose fingerprint is not in `harness/checker/baseline.json`, the fingerprints of the untouched base.
- `legacy_remaining`: findings of the base that are still there. Fixing legacy code lowers it; the fix never shows as a violation.

A fingerprint is `rule|path|detail` with the line number left out, so edits above a finding do not change it. The baseline stores how many times each fingerprint occurs, so a second copy of a legacy finding counts as introduced. H1 to H4 are measured per endpoint (`rule|endpoint`). A hidden test, `tests/legacy-parties.api.test.ts`, runs on every task, probes the parties endpoints and fails only if parties stops working or leaks across tenants (reported as the regression `legacy-parties`). A parties endpoint that keeps its legacy behavior counts under `legacy_remaining`.

Regenerate the baseline after any change to `base/`: `harness/checker/make-baseline.sh` (needs `DATABASE_URL` and pnpm).

The `conventions` evaluation takes the same approach. `harness/factory/conventions-baseline.json` ships only with the factory overlay, never in `base/`. Findings in it are not reported; new ones are, including new ones in the parties files. Its fingerprint is rule, path, message and the text of the line. Regenerate it with `harness/factory/make-baseline.sh` (needs bun).

## The pipeline

`harness/bin/run-sequence.sh A|D|N|M|B <sequence-id>` runs one sequence in one container of the `pb-wb07:0.36.0` image:

1. copy the base, start PostgreSQL, `pnpm install --frozen-lockfile`, commit. Arm A removes `builder`; the other arms overlay `harness/factory/` (N and M without its skill), and M and B register the MCP server;
2. per task: a headless session (`claude -p --bare ...`, prompt on stdin); outside arm A the validate gate and its repairs; the checker; the diff; a commit.

Per task the results land in `<runs>/<sequence>/<task>/`: `attempt-N/` (stream, result, wall seconds, and outside arm A `validate.json` and `validate.exit`), `checks.json`, `diff.patch`.

## Phases

1. **Model ladder** (`harness/bin/batch-ladder.sh`): arm D, the first 8 tasks, `claude-haiku-5-5`, `claude-sonnet-5-5` and `claude-opus-5-5`, one sequence each. It finds the cheapest model that completes the tasks.
2. **A against D** (`harness/bin/batch-ad.sh`): 3 sequences per arm of all 21 tasks, the arm order alternating, one model. It compares drift and cost.
3. **Interface** (`harness/bin/batch-interface.sh`): arms N, D, M and B, 3 sequences each of all 21 tasks, the arm order rotating, one model. It compares how the agent reaches the same factory: turns, tokens, cost, generator use, repairs and drift.

All three run sequences one at a time and skip finished ones. The analysis is descriptive, with no pass or fail thresholds: what each phase was expected to show, and what it showed, is recorded under `phases` in `workbench.json`.

## Results

Both phases ran `claude-sonnet-5-5`, three sequences per arm of the 21 tasks. A violation counts once per sequence, from the task that introduced it, even when it stays in the code until the end.

### Phase 2: A against D (CLI 0.29.0)

| Arm | Correct tasks | Violations introduced | Repairs | Escalations | Cost per sequence |
|---|---|---|---|---|---|
| A | 63/63 | 2 (V4) | – | – | $3.04 |
| D | 63/63 | 0 | 1 | 0 | $3.11 |

Arm A wrote a `parties` query without `scoped()` in T05 and copied the same query into `clients` in T17, both in one sequence. Arm D's single repair fixed what `validate` reported.

### Phase 3: interface (CLI 0.36.0)

| Arm | Correct tasks | Violations introduced | Repairs | Cost per sequence | Turns per sequence | Factory calls per sequence | Skill reads per sequence |
|---|---|---|---|---|---|---|---|
| N | 63/63 | 1 | 0 | $2.87 | 217 | 98 shell | 0 |
| D | 61/63 | 0 | 0 | $3.03 | 217 | 59 shell | 61 |
| M | 61/63 | 1 | 2 | $2.95 | 209 | 27 MCP | 0 |
| B | 63/63 | 2 | 0 | $3.00 | 215 | 26 MCP, 0 shell | 35 |

The twelve sequences cost $35.55. What the runs show:

- Correct tasks, cost and turns are close across the four arms. The interface changes how many calls reach the factory, and those calls are a small part of the cost.
- Arm B had the CLI and the MCP server, and in all three sequences it called the factory only through MCP.
- The four failed tasks are two cases where the agent ran the generator for T08 and then overwrote its page by copying the Deadlines feature, which left the heading `TimeEntries`. T18 then failed because T08 still failed. The generator output was correct both times.
- Three of the four introduced violations are the same one: in T17 a repository joins `matters` onto a scoped query (`.join('matters')`), which reads another tenant's rows. The checker reported it and `validate` did not, because its V4 rule looked only at `db(...)` calls. It happened in arms N and B. The rule now also reports joins on tenant tables; every phase ran before that change.
- The fourth is the holdout H1: an update to a party without an audit-log row, in arm M. `validate` does not check holdouts by design.
- Both repairs, in arm M, fixed what `validate` reported (a V4 and a V7).

## How to run

```bash
# Image: PostgreSQL, builder 0.36.0, Claude Code, the checker's tools, the pnpm store of the base
docker build -f harness/image/Dockerfile -t pb-wb07:0.36.0 .

# Free proof of the whole pipeline, no agent and no API key: reference patches instead of claude
AGENT=reference RUNS_DIR=/tmp/wb07-proof harness/bin/run-sequence.sh A ref-A
AGENT=reference RUNS_DIR=/tmp/wb07-proof harness/bin/run-sequence.sh D ref-D

# Paid runs (the API key is read from the macOS Keychain item anthropic-api-key)
harness/bin/batch-ladder.sh                # phase 1, TASKS_LIMIT=8, MODELS to override
MODEL=claude-opus-5-5 harness/bin/batch-ad.sh   # phase 2, SEQS=3
harness/bin/batch-interface.sh             # phase 3, SEQS=3, MODEL defaults to claude-sonnet-5-5

# Scorecards for the dashboard and the drift record
python3 -I harness/make_bench.py $HOME/pb-experiment/wb07/phase1b/ladder/runs
python3 -I harness/make_bench.py $HOME/pb-experiment/wb07/phase1b/a-check/runs
python3 -I harness/make_bench.py $HOME/pb-experiment/wb07/phase2-sonnet/runs
python3 -I harness/make_bench.py $HOME/pb-experiment/wb07/interface/runs
```

Environment: `MODEL` (default `claude-opus-5-5`), `BUDGET_USD` per session (default 10), `MAX_REPAIRS` (default 2), `TASKS_LIMIT`, `IMAGE`, `RUNS_DIR`.

`make_bench.py` writes one scorecard per task session under `results/` (arm D as `with-schematics`, arm A as `without-schematics`; sweeps `wb07-ladder-<model>` and `wb07-ad-seqN`). Cost, tokens and wall time include the repair sessions. Each scorecard has a `drift` object: violations introduced, `legacy_remaining`, repair count, `escalated` and `builder_use` (builder subcommands run in the shell, pbuilder MCP tool calls, and reads of the skill). `results-drift.json` holds the same per sequence and task, plus every validate run's findings; each call replaces only the rows of the sequences in its runs dir.

## Proving the pieces without an agent

| Script | Proves |
|---|---|
| `harness/factory/prove-factory.sh` | `validate` gives 0 findings on the base plus the overlay; the generator's output passes the gates and the evaluation; each seeded V1 to V8 is reported with exit 6; a new violation inside parties is reported and the legacy ones are not |
| `harness/checker/validate-legacy.sh` | the checker counts a new violation inside parties and one elsewhere as introduced, and a fixed parties violation lowers `legacy_remaining` |
| `harness/reference/validate.sh` | the 21 reference solutions pass the gates in order |
| `harness/checker/validate-checker.sh` | the checker accepts every reference solution with no regression and no introduced violation, and counts each seeded V1 to V8 and H1 to H4 alone |
| `AGENT=reference harness/bin/run-sequence.sh` | the pipeline end to end: setup, gate, checker, commit |

## Limits

- The evaluation is regex based, so it can miss a violation the checker measures. That gap is a result, not a defect to hide: phase 3 found one (joins on tenant tables), recorded under Results before the rule was changed.
- Parties has no access check, so it does not enforce roles or membership: any authenticated user who names a tenant can use it. It never mixes data between tenants; the V3 finding is the missing check.
- The baselines freeze the base's findings. An agent that rewrites a legacy line changes its fingerprint in the evaluation, which then reports it.
- The generator takes a `parent` field without a foreign key or a tenant check on the parent.
- CLI 0.29.0 ignores `verifiedBy`, so the generator does not declare it.
- Results come from one model family and one app. They say nothing about other stacks.
