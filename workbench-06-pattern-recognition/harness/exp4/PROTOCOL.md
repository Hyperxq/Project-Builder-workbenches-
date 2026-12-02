# Experiment 4: Selection against the catalog and against writing by hand

**Registered before any run.** The two A/B comparisons are also entries in `workbench.json` `experiments` (`wb06-selection-vs-hand`, `wb06-selection-vs-catalog`). This file fixes the definitions behind them and the two hypotheses that do not fit that schema. `make_bench.py` implements them as written.

## Question

Experiment 3 gave an agent a catalog of five schematics, two that fit the repeated changes and three distractors. The agent chose the right schematic on all 21 pattern tasks, but median cost per task fell only 16% against writing by hand, and median tokens 1%. On the cheap static-page tasks, reading the catalog cost more than the schematic saved. Selection (roadmap Project-Builder-Schematics/project-builder-architecture#91) replaces reading the catalog with declared metadata, `builder selection shortlist`, `builder selection dry-run` with content, and the choose loop in the pbuilder skill. This experiment measures whether that closes the gap.

## Arms

All three arms run on the same image, `pb-wb06-exp4:0.29.0` (`harness/exp4/image`): the experiment 3 runner with Claude Code 2.1.308 unchanged and only the `builder` binary replaced by the published 0.29.0. The base declares `@pbuilder/sdk` 0.27.0 in every arm.

| Arm | Label | What the repository has |
|---|---|---|
| a | By hand (`without-schematics`) | No pbuilder skill and no `builder` binary, as in experiment 3. |
| b | Catalog (`with-schematics`) | `harness/exp3/catalog` unchanged: path-only entries without selection metadata, inputs with a `label` and no `description`, and the pbuilder skill the base carries from CLI 0.9.11, which chooses by reading `builder info`. Session context `harness/exp3/context-catalog.md`. |
| c | Selection (`with-schematics`, sweeps `wb06-exp4-selection-seqN`) | `harness/exp4/catalog`: the same five schematics with the same factories and templates. Each entry declares a title, Jobs, keywords and its description, each input has a `description` (the experiment 3 `label`, moved), and the pbuilder skill is the one `builder init` 0.29.0 writes, whose `choose.md` is the Selection loop. Session context `harness/exp4/context-selection.md`. |

Arm b keeps its 0.9.11 skill on purpose. With the 0.29.0 skill, its Shortlist would be empty (no metadata) and the skill forbids picking an unselectable schematic by hand, so arm b would turn into a second by-hand arm. Keeping CLI and SDK equal in b and c leaves the metadata and the loop as the only difference between them.

The Jobs declared in arm c were written before any run from what each schematic does, not from the task prompts. A probe before registration showed that the Shortlist ties `author-field` and the distractor `author-column` for the Jobs "add a field to the author" and "show an author field in the list". That tie is left as it is: telling them apart is the Dry Run's job.

## Constants

- Base `base/`, prompts `harness/tasks/T01` to `T10` in `sequence.json` order, checker `harness/checker/check-task.sh`, all as in experiment 3.
- One headless session per task (`claude -p --bare`, `claude-opus-5-5`, `--max-budget-usd 10`), one container per sequence, repository carried over and committed between sessions.
- 3 sequences per arm, 30 sessions per arm. Sequences run one at a time, never in parallel; the arm order rotates per sequence (a b c, b c a, c a b).

## Hypotheses

| ID | Hypothesis (roadmap #91, H9) | Measure | Supported when |
|---|---|---|---|
| H9-1 | Finding a schematic costs far fewer tokens than reading the catalog. | Median `tokens_all` per pattern task (P1 and P2, 21 sessions per arm), arm c against arm b. | Arm c is at least 30% lower. |
| H9-2 | With Selection, the catalog reaches the 30% saving against writing by hand. | Median `cost_usd` and median `tokens_all` per task over all 30 sessions, arm c against arm a. | Either median is at least 30% lower (the experiment 3 criterion). |
| H9-3 | Selection still picks the right schematic with distractors present. | On the 21 pattern sessions of arm c: `builder execute` of the expected schematic (P1 `author-field`, P2 `static-page`), and any `execute` of another schematic. | At least 20 of 21 right uses and no distractor executed. |
| H9-4 | The Plan's content rules out a near distractor. | Sessions of arm c that Dry Run a distractor (`author-column`, `redirect-route`, `overview-card`), and whether that distractor is then executed. | Every distractor Dry Run is followed by no `execute` of it. When no session Dry Runs a distractor, H9-4 is reported as untested, not as supported. |

Correctness must be no worse in arm c than in arm a: every session scored by `check-task.sh`, with regressions recorded. Cost, tokens, turns and wall seconds come from each session's `result.json`.

## Run it

```bash
docker build -t pb-wb06-exp4:0.29.0 harness/exp4/image
IMAGE=pb-wb06-exp4:0.29.0 CATALOG=$PWD/harness/exp4/catalog harness/exp3/prove-catalog.sh   # no agent, no cost
harness/exp4/batch.sh                                  # logs under ~/pb-experiment/wb06/exp4
EXPERIMENT=exp4 python3 -I harness/exp3/make_bench.py # scorecards and results-selection-exp4.json
```

Forecast from experiment 3, where each arm's 30 sessions cost about $6: about $18 to $25 for the 90 sessions.
