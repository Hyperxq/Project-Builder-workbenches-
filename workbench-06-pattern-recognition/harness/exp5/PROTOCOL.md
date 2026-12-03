# Experiment 5: how large a catalog Selection pays for

**Registered before any run.** The comparisons are also entries in `workbench.json` `experiments` (`wb06-exp5-selection-vs-hand-<N>` for each catalog size, and `wb06-exp5-selection-vs-catalog-30`). This file fixes the definitions behind them and the hypotheses that do not fit that schema. `bootstrap.py` and `make_bench.py` implement them as written.

## Question

Experiment 4 gave Selection a catalog of five schematics. Over a whole sequence it cost 6% less than writing by hand, with a bootstrap 95% interval of -14% to +4%, and the agent mostly read `builder info default` instead of running the Shortlist. With five schematics, reading the whole catalog once is cheap. Experiment 5 grows the catalog and asks where Selection starts to pay (roadmap Project-Builder-Schematics/project-builder-architecture#91, H11). CLI 0.30.0 adds Shortlist with inputs, `rest` on a Small Catalog of at most 10 selectable generators, and `next_step`. Catalogs of 10 and 11 sit on either side of that limit, so they measure whether 10 is the right number and not only whether the limit works.

## Arms

| Arm | Label | What the repository has |
|---|---|---|
| A | By hand (`without-schematics`) | No pbuilder skill and no `builder` binary. Sequences 1 to 3 reused from experiment 4 (sweeps `wb06-exp4-seqK`), sequences 4 and 5 new (`wb06-exp5-a5-seq4`, `wb06-exp5-a5-seq5`). |
| B | Catalog (`with-schematics`) | The first N schematics of the ordered list below, path-only entries without selection metadata, inputs with a `label` and no `description`, and the pbuilder skill of CLI 0.9.11. Context `harness/exp3/context-catalog.md`. Run at N = 15 and 30 (sweeps `wb06-exp5-b<N>-seqK`). B at 5: sequences 1 to 3 reused from experiment 4 (sweeps `wb06-exp4-seqK`, arm `with-schematics`), sequences 4 and 5 new (`wb06-exp5-b5-seq4`, `wb06-exp5-b5-seq5`). |
| C | Selection (`with-schematics`) | The first N schematics with title, Jobs, keywords and description, a `description` on every input, and the skill `builder init` 0.30.0 writes. Context `harness/exp4/context-selection.md`. Run at N = 5, 10, 11, 15 and 30 (sweeps `wb06-exp5-c<N>-seqK`). |

Arm A and arm B at 5 reuse experiment 4 for sequences 1 to 3 because neither depends on what changed. Arm A uses no builder, so the CLI version and the catalog cannot reach it. Arm B at 5 is valid because its `builder info` output and its 0.9.11 skill are unchanged by 0.30.0, which changes Selection. Sequences 4 and 5 of both arms are new runs, so each of these two arms mixes sessions from two days (experiment 4 ran on 2026-12-02; the new ones run later). The risk is drift outside the repository: the model snapshot behind `claude-opus-5-5`, Claude Code, API latency and prompt-cache behaviour. The experiment 4 image (Claude Code 2.1.308) and the same model id are used, which fixes what the repository controls but not what the provider changes. `bootstrap.py` reports the totals per sequence, so a visible step between sequences 1 to 3 and 4 and 5 shows in the output. Arm C at 5 is run again on 0.30.0 because Selection is what changed, so the five-schematic point is measured on the same CLI as the larger ones.

## Constants

- Base `base/` with `@pbuilder/sdk` 0.27.0 in every arm, prompts `harness/tasks/T01` to `T10` in `sequence.json` order, checker `harness/checker/check-task.sh`, all as in experiments 3 and 4.
- Image `pb-wb06-exp5:0.30.0` (`PBUILDER_VERSION=0.30.0`): the experiment 4 runner with Claude Code 2.1.308 and `builder` 0.30.0.
- One headless session per task (`claude -p --bare`, `claude-opus-5-5`, `--max-budget-usd 10`), one container per sequence, repository carried over and committed between sessions.
- 5 sequences per arm and size, 50 sessions each: 5 sizes of C and 2 of B give 7 catalogs and 35 new sequences (350 sessions), plus sequences 4 and 5 of arms A and B at 5 (4 sequences, 40 sessions): 390 new sessions in total.
- Sequences run one at a time, never in parallel. Within each round `seqK` all seven catalogs run once (and, in rounds 4 and 5, arms A and B at 5), and the catalog that goes first rotates between rounds.
- Sweep ids: `wb06-exp5-c<N>-seq<K>` for C and `wb06-exp5-b<N>-seq<K>` for B, with K from 1 to 5. A and B at 5 keep their experiment 4 ids for sequences 1 to 3 and use `wb06-exp5-a5-seq<K>` and `wb06-exp5-b5-seq<K>` for K = 4 and 5. `bootstrap.py` and `make_bench.py` read them as such.
- Right use is as in experiment 4: P1 `author-field`, P2 `static-page`. Every other `builder execute` in a session is a wrong use.

## Catalogs

The catalog of size N is the first N entries of one ordered list. The first five are the experiment 4 catalog unchanged. Each new entry has a factory, a `bun test` factory test that runs it and runs it again unchanged (idempotence), a `schema.json` with a description on every input, and the selection metadata below. Arm B uses the same schematics without that metadata.

| Size step | Entries |
|---|---|
| 5 | `author-field`, `static-page`, `author-column`, `redirect-route`, `overview-card` |
| 6 to 10 | `author-filter`, `sidebar-footer-text`, `mock-endpoint`, `ui-component`, `not-found-page` |
| 11 | `dashboard-section` |
| 12 to 15 | `author-badge`, `query-hook`, `sidebar-link-external`, `e2e-spec` |
| 16 to 30 | `zustand-store`, `typed-env-config`, `form-dialog`, `empty-state`, `confirm-dialog`, `page-size-select`, `entity-feature`, `hook-test`, `breadcrumb-route`, `tabs-page`, `sidebar-icon`, `detail-action-link`, `api-client-method`, `theme-toggle`, `date-format-util` |

Every entry is checked against the base: `src/routes/` (file routes, `__root.tsx`), `src/app/shell/app-sidebar.tsx` and `mock-indicator.tsx`, `src/features/authors/` (domain, application, infrastructure, presentation), `src/components/ui/` (25 components, including `badge`, `breadcrumb`, `dialog`, `alert-dialog`, `empty`, `select`, `tabs`), `src/shared/` (`api/client.ts`, `api/pagination.ts`, `stores/mock.store.ts`), `mocks/` (`handlers.ts`, `core/types.ts`, `domains/authors.mock.ts`, fixtures), `e2e/`, `.env.development` and the dependencies in `package.json` (`zustand`, `sonner`, `next-themes`, `msw`, `@playwright/test`). Each one edits or adds files that exist in that layout and must leave `pnpm typecheck`, `pnpm lint` and `pnpm test:run` green after every task of the sequence, which `prove-catalog.sh` checks for the whole catalog.

No distractor fits a task of `harness/tasks/` exactly. T03 (author count on the Overview card), T07 (app version read from `package.json` in the sidebar footer) and T10 (`Copy email` button with `navigator.clipboard.writeText` and a toast) stay one-offs: the nearest distractors (`dashboard-section`, `api-client-method`, `sidebar-footer-text`, `theme-toggle`, `detail-action-link`) lack the data source, the version read or the clipboard call that the task needs.

| Entry | What it generates in this app | Closest to |
|---|---|---|
| `author-filter` | A country `Select` above the Authors list that filters the list through a `country` search param | P1 (Authors list) |
| `sidebar-footer-text` | A fixed line of text in the sidebar footer next to the mock indicator | T07 |
| `mock-endpoint` | An MSW handler for a new GET route, with its `MockRouteKey`, fixture and spec | unrelated |
| `ui-component` | A component under `components/ui/` with variants and a test | unrelated |
| `not-found-page` | A catch-all `$.tsx` route that renders a 404 page with a link home, no sidebar entry | P2 |
| `dashboard-section` | A titled `section` with a heading and a caption on the Overview page, below Entities | T03 |
| `author-badge` | A `Badge` next to the name on the author detail page, driven by an existing author field | P1 (detail page) |
| `query-hook` | A TanStack Query hook with its key factory entry for an existing `api` method | unrelated |
| `sidebar-link-external` | A sidebar entry that opens an external URL in a new tab | P2 |
| `e2e-spec` | A Playwright spec under `e2e/` that visits a route and checks its heading | unrelated |
| `zustand-store` | A small Zustand store under `src/shared/stores/` with a test | unrelated |
| `typed-env-config` | A `VITE_*` variable in `.env.development`, its type in `vite-env.d.ts` and a typed reader in `src/shared/config/` | unrelated |
| `form-dialog` | A `Dialog` containing a react-hook-form form with a Zod schema, with a test | unrelated |
| `empty-state` | A reusable empty-state component built on `components/ui/empty.tsx`, with a test | unrelated |
| `confirm-dialog` | A reusable confirm dialog built on `alert-dialog` with a test | unrelated |
| `page-size-select` | A page-size `Select` on the Authors list that replaces the fixed `PAGE_SIZE` | unrelated |
| `entity-feature` | The domain, api, hooks and list page files for a new entity under `src/features/<name>/` | P1 |
| `hook-test` | A test file for an existing hook in `src/features/<feature>/application/` | unrelated |
| `breadcrumb-route` | A breadcrumb trail at the top of an existing route's page | P2 |
| `tabs-page` | A route at `/<slug>` with a `Tabs` component and placeholder panels, no sidebar entry | P2 |
| `sidebar-icon` | Changes the icon of an existing sidebar entry | P2 |
| `detail-action-link` | A link button on the author detail page that opens an `https://` URL built from an author field | T10 |
| `api-client-method` | A typed GET method on a feature's api object and its path | T03 |
| `theme-toggle` | A light/dark toggle button in the sidebar footer using `next-themes` | T07 |
| `date-format-util` | A `formatDate` helper in `src/lib/` with a test | unrelated |

Near-misses and unrelated entries are spread across the steps: 6 to 10 has three near and two unrelated, 11 is one near entry, 12 to 15 has two and two, and 16 to 30 has seven near and eight unrelated. Size 11 adds `dashboard-section` on purpose, a near-miss for T03, so the 10 to 11 contrast cannot be read as only a count change; H11-4 is descriptive for that reason.

### Selection metadata for the new entries

Written before any run from what each schematic does, not from the task prompts. Fields follow `harness/exp4/catalog/project-builder.json`; each entry also has `"path": "./schematics/<name>"`.

```json
{
  "author-filter": {"title": "Adds a country filter to the Authors list", "jobs": ["filter the authors list", "narrow authors by country"], "keywords": ["author", "filter", "country", "list"], "description": "Adds a country select above the Authors list and filters the rows through a search param."},
  "sidebar-footer-text": {"title": "Adds a line of text to the sidebar footer", "jobs": ["add text to the sidebar footer", "show a note below the navigation"], "keywords": ["sidebar", "footer", "text"], "description": "Adds a fixed line of text to the sidebar footer, next to the mock indicator."},
  "mock-endpoint": {"title": "Adds a mocked GET endpoint", "jobs": ["mock a new endpoint", "add an MSW handler"], "keywords": ["msw", "mock", "handler", "endpoint"], "description": "Adds an MSW handler for a new GET route with its route key, fixture and handler spec."},
  "ui-component": {"title": "Adds a UI component", "jobs": ["add a component to the design system", "create a reusable component"], "keywords": ["component", "ui", "variants"], "description": "Adds a component under components/ui with class-variance-authority variants and a test."},
  "not-found-page": {"title": "Adds a 404 page", "jobs": ["add a not found page", "handle unknown urls"], "keywords": ["404", "not found", "route"], "description": "Adds a catch-all route that renders a not found message with a link back to the Overview."},
  "dashboard-section": {"title": "Adds a section to the Overview page", "jobs": ["add a section to the overview", "add content to the dashboard"], "keywords": ["overview", "dashboard", "section"], "description": "Adds a titled section with a heading and a caption below the Entities section of the Overview page."},
  "author-badge": {"title": "Adds a badge to the author detail page", "jobs": ["show a badge on the author page", "highlight an author attribute"], "keywords": ["author", "badge", "detail"], "description": "Adds a badge next to the author's name on the detail page, shown when an existing author field has a value."},
  "query-hook": {"title": "Adds a query hook", "jobs": ["add a data hook", "read data with TanStack Query"], "keywords": ["query", "hook", "react-query"], "description": "Adds a TanStack Query hook and its key for an existing api method."},
  "sidebar-link-external": {"title": "Adds an external link to the sidebar", "jobs": ["link to an external site from the sidebar", "add a docs link"], "keywords": ["sidebar", "link", "external"], "description": "Adds a sidebar entry that opens an external URL in a new tab."},
  "e2e-spec": {"title": "Adds an end-to-end spec for a route", "jobs": ["add an e2e test", "test a page in the browser"], "keywords": ["playwright", "e2e", "spec"], "description": "Adds a Playwright spec that opens a route in mock mode and checks its heading."},
  "zustand-store": {"title": "Adds a Zustand store", "jobs": ["add client state", "create a store"], "keywords": ["zustand", "store", "state"], "description": "Adds a small Zustand store under shared/stores with a test."},
  "typed-env-config": {"title": "Adds a typed environment variable", "jobs": ["add an env variable", "read configuration from the environment"], "keywords": ["env", "config", "vite"], "description": "Adds a VITE_ variable to .env.development, its type, and a typed reader under shared/config."},
  "form-dialog": {"title": "Adds a form in a dialog", "jobs": ["collect input in a dialog", "add a modal form"], "keywords": ["dialog", "form", "zod"], "description": "Adds a dialog with a react-hook-form form validated by a Zod schema, and a test."},
  "empty-state": {"title": "Adds an empty-state component", "jobs": ["show an empty state", "add a no-results message"], "keywords": ["empty", "state", "component"], "description": "Adds a reusable empty-state component built on the Empty primitive, with a test."},
  "confirm-dialog": {"title": "Adds a confirm dialog component", "jobs": ["ask before a destructive action", "add a confirmation dialog"], "keywords": ["confirm", "dialog", "alert"], "description": "Adds a reusable confirm dialog built on the alert dialog, with a test."},
  "page-size-select": {"title": "Adds a page-size select to the Authors list", "jobs": ["let users choose the page size", "change rows per page"], "keywords": ["pagination", "page size", "select"], "description": "Adds a select for the page size to the Authors list, replacing the fixed page size."},
  "entity-feature": {"title": "Adds a feature module for a new entity", "jobs": ["add a new entity", "scaffold a feature"], "keywords": ["entity", "feature", "scaffold"], "description": "Adds the domain schema, api object, query hooks and list page of a new entity under features."},
  "hook-test": {"title": "Adds a test for an existing hook", "jobs": ["test a hook", "cover a query hook"], "keywords": ["test", "hook", "vitest"], "description": "Adds a test file that renders an existing application-layer hook against the mock API."},
  "breadcrumb-route": {"title": "Adds a breadcrumb to a page", "jobs": ["add a breadcrumb", "show where the user is"], "keywords": ["breadcrumb", "route", "navigation"], "description": "Adds a breadcrumb trail at the top of an existing page."},
  "tabs-page": {"title": "Adds a page with tabs", "jobs": ["add a tabbed page", "split a page into tabs"], "keywords": ["tabs", "page", "route"], "description": "Adds a route with a tab list and one placeholder panel per tab."},
  "sidebar-icon": {"title": "Changes a sidebar entry's icon", "jobs": ["change the sidebar icon", "pick another icon for a menu entry"], "keywords": ["sidebar", "icon", "lucide"], "description": "Replaces the icon of an existing sidebar entry with another lucide icon."},
  "detail-action-link": {"title": "Adds a link button to the author detail page", "jobs": ["add a link to the author page", "open an external profile from an author"], "keywords": ["author", "detail", "link", "button"], "description": "Adds a button on the author detail page that opens an https URL built from an author field."},
  "api-client-method": {"title": "Adds a method to a feature's api object", "jobs": ["add an api call", "call a new endpoint from a feature"], "keywords": ["api", "client", "fetch"], "description": "Adds a typed GET method to a feature's api object for a given path."},
  "theme-toggle": {"title": "Adds a light and dark toggle to the sidebar", "jobs": ["switch themes", "add a dark mode button"], "keywords": ["theme", "dark mode", "sidebar"], "description": "Adds a button in the sidebar footer that switches between light and dark with next-themes."},
  "date-format-util": {"title": "Adds a date formatting helper", "jobs": ["format a date", "add a date helper"], "keywords": ["date", "format", "util"], "description": "Adds a formatDate helper under lib that formats an ISO date for display, with a test."}
}
```

Each input of each new schematic gets a `description` in `schema.json`; arm B gets the same input as a `label`.

## Hypotheses

S_N is the cost of a sequence by hand (arm A) minus its cost with Selection at N (arm C). All ten tasks count, so the toll on the tasks that have no pattern is in it. Selection pays at N when S_N > 0 and the bootstrap 95% interval excludes 0.

| ID | Hypothesis (roadmap #91, H11) | Measure | Supported when |
|---|---|---|---|
| H11-1 | Selection pays from 15 schematics. | `bootstrap.py`: median over sequences of total cost, A minus C at N, for N = 5, 10, 11, 15 and 30. | S_15 > 0 and S_30 > 0, each with a 95% interval that excludes 0. The same figure at 5, 10 and 11 is reported without a threshold. |
| H11-2 | At 30 schematics Selection costs less than the catalog. | Median total cost per sequence, C at 30 minus B at 30. | The difference is below 0 and its 95% interval excludes 0. |
| H11-3 | Selection keeps picking the right schematic as the catalog grows. | On the 35 pattern sessions of each catalog: `builder execute` of the expected schematic, and any `execute` of another one (`results-selection-exp5.json`). | At least 33 of 35 right uses (the same 20 of 21 rate over 5 sequences) and no distractor executed, in arm C at every size. Arm B at 15 and 30 is reported the same way. |
| H11-4 | Going from 10 to 11 schematics changes the cost of Selection. | C at 10 minus C at 11, same bootstrap, plus the Shortlist calls of each. | Descriptive: reported with its interval, no threshold. |

Correctness must be no worse in arms C and B than in arm A: every session is scored by `check-task.sh` and regressions are recorded.

### Reporting rules

- **Per sequence.** The unit of the bootstrap is the sequence: the total `cost_usd` of its ten sessions. A sequence with fewer than ten sessions is left out of the totals and listed.
- **Interval.** `bootstrap.py` resamples the sequences of each arm independently, 10000 times with seed 20261203, takes the median of each resample, and reports the 2.5th and 97.5th percentiles of the difference. With 5 sequences per arm a resampled median is still one of the observed totals, but the extreme total is the median of a resample only about 6% of the time, so the 2.5th and 97.5th percentiles of the difference no longer sit on the extremes of the two arms. An interval can exclude 0 when one sequence of an arm overlaps the other arm, as long as the medians are apart (`test_bootstrap.py` pins one such case). With 5 values per arm the interval is still coarse, and it is wide when two or more sequences overlap.
- **Per pattern.** Medians are reported per task, and per pattern as P1, P2 and one-off, each over its own sessions. A pooled median over pattern tasks is never used: in the experiment 4 data it mixes a P1 saving with a P2 loss into a single figure that describes neither.
- **Cost against tokens.** Before a cost is used, `bootstrap.py` computes dollars per million tokens (`tokens_all` is input, cache creation, cache read and output tokens) for each session and flags any session below 25% of the median of its arm and size. A reported cost far below what its tokens imply (a Haiku run in workbench 07 logged 1.37M tokens as $0.036) is not trusted. Flagged sessions are listed, and every result is also given with the sequences that contain a flagged session left out.
- **Authoring cost.** Experiment 2 measured what it costs the agent to write a schematic: in the 10 sequences where it automated the static page (P2, at the second occurrence in every sequence), the median session cost was $0.38, against $0.12 and $0.13 for the first and third occurrences done by hand (`results-recognition/summary.json`, `patterns.P2.median_cost_by_occurrence`). The optional Author field (P1) was automated in 2 of 10 sequences, too few to give a median authoring cost, and none is reported for it. The break-even is `ceil(0.38 / S_N)` sequences, computed by `bootstrap.py --authoring-cost 0.38` for each N with S_N > 0. It counts one schematic, the static page; the cost of writing the other schematics of the catalog is not included, because the 25 distractors are not written for this sequence.

## Run it

```bash
docker build -t pb-wb06-exp5:0.30.0 harness/exp5/image
for n in 5 10 11 15 30; do IMAGE=pb-wb06-exp5:0.30.0 ARM=selection CATALOG_SIZE=$n harness/exp3/prove-catalog.sh; done   # no agent, no cost
for n in 15 30; do IMAGE=pb-wb06-exp5:0.30.0 ARM=catalog CATALOG_SIZE=$n harness/exp3/prove-catalog.sh; done
FORECAST_ONLY=1 harness/exp5/batch.sh                  # prints the forecast and stops
harness/exp5/batch.sh                                  # logs under ~/pb-experiment/wb06/exp5
EXPERIMENT=exp5 python3 -I harness/exp3/make_bench.py # scorecards and results-selection-exp5.json
python3 -I harness/exp5/bootstrap.py results --authoring-cost 0.38 > results-exp5.json
python3 -I -m unittest discover -s harness/exp5      # the bootstrap's own test
```

`harness/exp5/materialise.py` writes the catalog of size N for an arm (`catalog` or `selection`) from `harness/exp5/catalog/`: `run-sequence.sh` calls it when `CATALOG_SIZE` is set and keeps the result in the sequence's log directory, and `prove-catalog.sh` calls it before proving. `prove-catalog.sh` proves the tasks and then runs every other entry of the catalog on the final state with the inputs in `harness/exp5/distractors.sh`, checking `pnpm typecheck`, `pnpm lint` and `pnpm test:run`; `page-size-select` runs alone because `author-filter` rewrites the same lines of the Authors list. `batch.sh` runs the matrix in the order above, skips finished sequences, refuses incomplete ones and prints its forecast before the first run.

Forecast: 390 new sessions, about $78 at about $0.20 per session, an estimate from experiment 4 ($5.7 to $6.3 per arm of 30 sessions). It includes the 40 sessions that complete arms A and B at size 5. The paid runs start only after this forecast is approved.
