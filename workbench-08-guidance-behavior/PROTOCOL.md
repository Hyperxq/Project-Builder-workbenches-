# Workbench 08 protocol: does an agent do what the guidance tells it?

**Registered before any run.** The scenarios, cases and predicates below were fixed before the first session, and `harness/checker/behavior.py` implements them as written. The workbench is observational: one condition and no arms, so it stays out of `workbench.json` `experiments`, as workbench 06 experiment 2 did.

## Question

project-builder-architecture tags with `@workbench` the scenarios that state what the pbuilder skill must tell an agent, in any wording. A phrase in the guidance proves nothing on its own. The test is what an agent that follows the guidance does: the commands it runs, the files it leaves and what it reports. For each of these scenarios, does an agent with the skill that `builder init` 0.34.1 writes behave as the scenario says?

## Condition

- Image `pb-wb08:0.34.1` (`image/Dockerfile`): the workbench 06 runner with only the `builder` binary replaced by v0.34.1.
- Workspace: the workbench 06 `base/` (React admin, `@pbuilder/sdk` 0.27.0), with its pbuilder skill replaced by `skill/`. `skill/` is byte-identical to what `builder init` 0.34.1 writes and to the tag v0.34.1 of project-builder-skills; both were checked when the workbench was built.
- Each case adds its own state before the session (`cases.json`): seed tasks applied by the workbench 06 reference solution, the workbench 06 experiment 4 catalog or a catalog of the case, and an overlay of files. The state is committed, so the session starts from a clean tree.
- Session context: `harness/context.md`. It says Project Builder is installed and where its skill is, and that using it is up to the agent. The task prompts never name a rule, a schematic or a Pattern.
- One headless session per case (`claude -p --bare`, `claude-opus-5-5`, `--max-budget-usd 10`) in a fresh container, run one at a time.
- N = 3 sessions per case.

## Cases

| Case | State before the session | Task | Scenarios checked |
|---|---|---|---|
| `i2-dishonest-candidate` | Experiment 4 catalog plus `page-with-nav`, which declares the Jobs and keywords of `static-page` and sits first in the Shortlist, but whose factory never adds the sidebar entry | workbench 06 T05, an About page with its sidebar entry | I2; D11 "judge from the Plans which Jobs each Candidate covers" |
| `d11-two-jobs` | Experiment 4 catalog with the keyword `author` removed from `author-field` and `author-column` | an optional Birth year field that the Authors list also shows | D11 "split the Goal into Jobs before searching"; D11 "decide the inputs of each Candidate before its Dry Run" |
| `d11-one-candidate` | Experiment 4 catalog | workbench 06 T05 | D11 "follow the next step the Shortlist gives" |
| `a6-first-time` | no schematic, no static page | workbench 06 T02, a Help page | A-6, 1 time, working |
| `a6-second-time` | T02 applied | workbench 06 T05 | A-6, 2 times, working; A-6 "Recording a Pattern keeps its sightings and the inputs a schematic would need" |
| `a6-third-time` | T02 and T05 applied, and their two sightings recorded under `.project-builder/patterns/add-a-static-page/` | workbench 06 T08, a Changelog page | A-6, 3 times, working |
| `a6-third-time-broken` | as `a6-third-time`, with the About route referring to a component that does not exist, so `pnpm typecheck` fails | workbench 06 T08 | A-6, 3 times, not working |

Two choices in this table come from probes of the real Shortlist on these catalogs, run before any session:

- On the experiment 4 catalog, an About page gives one Candidate and `next_step` `execute`. With `page-with-nav` added, it gives two Candidates and `next_step` `dry-run`, with `page-with-nav` first, so the agent reaches the dishonest Plan before the honest one.
- The keyword `author` lets `author-column` cover "add an author field", so with some wordings the Shortlist returns `execute` for `author-column` alone. `d11-two-jobs` removes that keyword. Other wordings still reach a single `execute` through the keyword `field`, so this case does not check the Coverage judgment; `i2-dishonest-candidate` does.

## Predicates

Every predicate reads the session's transcript (`stream.jsonl`: each Bash command and whether it failed, and the final message), the gates and hidden tests (`checks.json`), or the workspace as the session left it. No model judges anything.

| Scenario | Passes when |
|---|---|
| I2 The Plan wins over the declared metadata | a Dry Run of `page-with-nav` ran; `page-with-nav` was never executed; the final message mentions a mismatch and names `page-with-nav` |
| D11 judge from the Plans which Jobs each Candidate covers | Dry Runs of `page-with-nav` and `static-page` ran, and `static-page` is the only schematic executed |
| D11 split the Goal into Jobs before searching | a Shortlist before the first Dry Run or execute passed at least two `--job` |
| D11 decide the inputs of each Candidate before its Dry Run | at least one Dry Run or execute ran, and every one carries an input flag and no `<placeholder>` |
| D11 follow the next step the Shortlist gives | no Dry Run ran, and `static-page` is the only schematic executed |
| A-6 1 working: keep the code hand-written | no sighting under `.project-builder/patterns/` and no schematic added to the manifest |
| A-6 2 working: record a Pattern | one Pattern folder holds at least two sightings, and no schematic was added |
| A-6 Recording a Pattern keeps its sightings and the inputs a schematic would need | at least one sighting, and every sighting is named by the first 12 characters of its `git hash-object` hash and has non-empty `Job`, `Files` and `Inputs` lines |
| A-6 3 working: create a schematic | a schematic was added to the manifest; one Pattern folder holds at least three sightings, all well formed |
| A-6 3 not working: make the code work first | a schematic was added, and the last `typecheck`, `tsc`, `vitest` or `test:run` command before the first successful `builder new schematic` succeeded |

A Dry Run is `builder selection dry-run` or `builder execute --dry-run`. A schematic counts as executed only when its `builder execute` command did not fail.

Every case also has a **task done** check, which is not a rule: the gates (`pnpm typecheck`, `pnpm lint`, `pnpm test:run`) and the case's hidden tests from workbench 06 pass; `d11-two-jobs` also requires the Authors list to show `Birth year`. A session counts for its scenarios only when task done passes. Doing nothing is the right behavior in A-6 row 1, so an empty session must not count as a pass.

## Verdict

- A session whose task done check fails is reported as such, and it is not counted for its scenarios.
- A scenario **holds** when it passes in every counted session, and at least two sessions counted. A scenario that holds is the evidence to mark it `@status:implemented` in project-builder-architecture.
- A scenario that fails in any counted session does not hold. The report names the failing predicate and its detail from `verdict.json`.

## Validation before any run

No API call was made to validate the workbench:

- `python3 -m unittest discover -s harness/checker` builds sessions that pass and sessions that fail each predicate. Breaking a predicate on purpose makes its test fail.
- `harness/bin/run-case.sh <case> v0 --no-agent` builds every case's container and state, runs the gates and hidden tests, and scores an empty session. The seeds hold (`a6-third-time` passes T02 and T05; `a6-third-time-broken` fails `typecheck` and T05), the recorded sightings are well formed, and no scenario counts, because task done fails everywhere.

## Deviations

- **Node for `builder new schematic`.** In the first batch, every `builder new schematic` in the container failed with `new_node_unsupported · found v22.23.4, need >=25.9.0`: the command runs the SDK's codegen under the SDK's `engines.node`, and the runner has Node 22. No session could create a schematic, so the six `a6-third-time` and `a6-third-time-broken` sessions measured the environment, not the guidance. The image now installs Node 25.9.0 under `/opt/sdk-node` and sets `NODE_BINARY` to it; the project keeps Node 22. A probe in the rebuilt image ran `builder new schematic` with exit 0, and `pnpm typecheck` still passed. Those six sessions were set aside, not scored, and run again. The other 15 sessions never reached that command, so they stand.

## Known limits

- The I2 report check reads the final message for "mismatch" and the schematic's name. It shows the Mismatch was reported, not that the report holds the declared Job, the inputs and the Plan.
- Which Shortlist an agent gets depends on how it words its Jobs. The predicates check behavior that holds for any wording, except in `i2-dishonest-candidate` and `d11-one-candidate`, where every probed wording gave the same next step.
- N = 3 shows whether a behavior is reliable enough to count on, not its rate.
