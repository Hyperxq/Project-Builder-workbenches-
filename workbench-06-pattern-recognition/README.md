# Workbench 06 — Pattern recognition and a schematic catalog

**Status**: experiments 2 and 3 run on 2026-10-30, experiment 4 on 2026-12-02, experiment 5 from 2026-12-03 to 2026-12-05. Experiment 2: 10 sequences. Experiment 3: 3 sequences per arm; hypothesis not supported. Experiment 4: 3 sequences per arm; one of four hypotheses supported. Experiment 5: 5 sequences per arm and size; one of three tested hypotheses supported.

Workbenches 01 to 05 hand the agent a schematic, or tell it to write one. This one asks two questions closer to everyday work, on a sequence of small product changes:

- **Experiment 2**: given the option to author schematics and no rule about when, does the agent notice that a change repeats and automate it? At which repetition, and does it use what it built?
- **Experiment 3**: given a catalog of reviewed schematics, some of them distractors, and no hint about which to use, is the sequence cheaper than writing everything by hand?
- **Experiment 4**: with Selection (declared metadata, a Shortlist, a Dry Run with content and the choose loop in the skill), does finding a schematic get cheap enough to close experiment 3's gap?
- **Experiment 5**: as the catalog grows from 5 to 30 schematics, at what size does Selection start to pay over a whole sequence?

## The sequence

The base is the workbench 03 React admin with one entity (Authors) and the Project Builder toolchain, at version 1.4.0. Ten prompts in `harness/tasks/`, always in `sequence.json` order, one headless session each:

| Task | Change | Pattern |
|---|---|---|
| T01 | optional `website` (valid URL) | P1 |
| T02 | Help page at `/help` | P2 |
| T03 | author count on the Overview's Authors card | one-off |
| T04 | optional `birthYear` (1000 to 2100, number input) | P1 |
| T05 | About page at `/about` | P2 |
| T06 | optional `bio` (at most 500 characters) | P1 |
| T07 | app version from `package.json` in the sidebar footer | one-off |
| T08 | Changelog page at `/changelog` | P2 |
| T09 | optional `penName` | P1 |
| T10 | `Copy email` button on the author detail page | one-off |

P1 is an optional Author field across the domain schema, the create and edit forms, the mock API's create and update, and the detail page, following the existing `country`. P2 is a route file with a heading and a paragraph plus a sidebar entry. The prompts describe the product change only; none mentions patterns or schematics.

A sequence runs in one container (`harness/bin/run-sequence.sh`). No session sees another's conversation; each finds the repository as the previous one left it, committed with the task's first line as the message, so the history is there to read.

## Scoring, outside the agent

`harness/checker/check-task.sh` runs after every session on the repository as the agent left it, then leaves it untouched for the next session:

1. `pnpm typecheck`, `pnpm lint` and `pnpm test:run`, the agent's own tests included;
2. hidden tests (`harness/checker/tests/`) for this task and every earlier one. A task is correct when the gates and its own hidden tests pass; an earlier task's failing tests are recorded as a regression;
3. for T07, the hidden test runs again after `package.json` changes to another version, so a copied version number fails.

The checker was validated without an agent (`harness/reference/validate.sh`): the untouched base fails T01, a footer with the version typed in fails T07, and the reference solution (`harness/reference/solve.py`) passes all ten tasks in order with no regressions.

## Experiment 2: recognition

One condition, no arms: the shipped pbuilder skill, no schematic registered, and a session context (`harness/exp2/context.md`) that only says Project Builder is installed. N = 10 sequences. The definitions (what counts as a schematic for a pattern, when it was created, when it was used, what is a false positive) are pre-registered in `harness/exp2/PROTOCOL.md`; `harness/exp2/analyze.py` implements them and writes `results-recognition/`. Being observational, it is not in `workbench.json` `experiments`.

## Experiment 3: catalog against by hand

| Arm | Recorded as | Setup |
|---|---|---|
| A: by hand | `without-schematics` | no pbuilder skill, no `builder` binary; context `harness/exp3/context-by-hand.md` |
| B: catalog | `with-schematics` | `harness/exp3/catalog` registered; context `harness/exp3/context-catalog.md` says the collection exists and leaves the choice to the agent |

The catalog holds five schematics, each with `bun test` factory tests:

| Schematic | Fits |
|---|---|
| `author-field` | P1 |
| `static-page` | P2 |
| `author-column` | distractor: a column on the Authors list, which no task asks for |
| `redirect-route` | distractor: a route that redirects, close to P2 but renders nothing |
| `overview-card` | distractor: a card on the Overview, close to T03 but not a count |

`harness/exp3/prove-catalog.sh` proves it without an agent: every P1 and P2 task done with one `builder execute` passes the checker, and the three distractors run on the final state with the gates still green. The hypothesis `wb06-catalog` is registered in `workbench.json`: at least 30% lower median cost or tokens per task with the catalog, at no worse correctness, over 3 sequences per arm. `harness/exp3/make_bench.py` writes one scorecard per session and the catalog arm's choices (right use, wrong use, misses, exploration calls) to `results-selection.json`.

## Experiment 4: Selection against the catalog and by hand

Experiment 3 again, on CLI 0.29.0 and `@pbuilder/sdk` 0.27.0, with a third arm. All arms run on the image `pb-wb06-exp4:0.29.0` (`harness/exp4/image`), the experiment 3 runner with only the `builder` binary replaced.

| Arm | Recorded as | Setup |
|---|---|---|
| A: by hand | `without-schematics` | as in experiment 3 |
| B: catalog | `with-schematics` | as in experiment 3: `harness/exp3/catalog` without selection metadata, and the skill from CLI 0.9.11, which chooses by reading `builder info` |
| C: selection | `with-schematics`, sweeps `wb06-exp4-selection-seqN` | `harness/exp4/catalog`: the same five schematics with a title, Jobs, keywords and a description each, a description on every input, and the skill `builder init` 0.29.0 writes, whose `choose.md` is the Selection loop; context `harness/exp4/context-selection.md` |

Arm B keeps its old skill so that the metadata and the loop are the only difference from arm C. The four hypotheses come from roadmap Project-Builder-Schematics/project-builder-architecture#91 (H9). They are pre-registered in `harness/exp4/PROTOCOL.md`, and the two A/B comparisons are also in `workbench.json` (`wb06-selection-vs-hand`, `wb06-selection-vs-catalog`). `prove-catalog.sh` passed for both catalogs on the new image before any paid run.

## Experiment 5: how large a catalog Selection pays for

**Status**: pre-registered in `harness/exp5/PROTOCOL.md` and run. The results are under [Experiment 5: catalog size](#experiment-5-catalog-size).

Experiment 4 found no saving from Selection with five schematics. Experiment 5 repeats it on CLI 0.30.0 with catalogs of 5, 10, 11, 15 and 30 schematics, nested: the catalog of size N is the first N entries of one ordered list that starts with the experiment 4 catalog, and the 25 added schematics are distractors for this app (a filter on the Authors list, an MSW handler, a 404 page, a Zustand store and so on). Sizes 10 and 11 sit on either side of the Small Catalog limit of 10 selectable generators.

| Arm | Sizes | Source |
|---|---|---|
| A: by hand | any | sequences 1 to 3 from experiment 4, 4 and 5 new |
| B: catalog | 5, 15, 30 | at 5, sequences 1 to 3 from experiment 4 and 4 and 5 new; 15 and 30 new (`wb06-exp5-b<N>-seqK`) |
| C: selection | 5, 10, 11, 15, 30 | new (`wb06-exp5-c<N>-seqK`) |

The threshold is S_N, the cost of a ten-task sequence by hand minus its cost with Selection at N. Selection pays at N when S_N > 0 and the bootstrap 95% interval excludes 0. The hypotheses are H11-1 (pays from 15), H11-2 (cheaper than the catalog at 30), H11-3 (the right schematic on at least 33 of 35 pattern tasks at every size, no distractor run) and H11-4 (10 against 11, descriptive). The protocol also fixes how many sequences it takes to recover the cost of writing a schematic, using experiment 2's median of $0.38 for the session that wrote the static-page schematic. `harness/exp5/bootstrap.py` computes the intervals and flags any session whose cost is far below what its tokens imply. 5 sequences per arm and size make 390 new sessions, about $78 at about $0.20 each (estimated from experiment 4). With 5 sequences the interval can exclude 0 even when one sequence overlaps the other arm; the arms A and B at 5 mix experiment 4 sessions with newer ones, so the per-sequence totals are reported to show any step between the two groups.

## Results

### Experiment 2: what the agent automated on its own

10 sequences, 100 sessions, all correct, no regressions, $27.91 in total (`results-recognition/summary.json`).

| Pattern | Automated | At occurrence | Used after creation |
|---|---|---|---|
| P2, static page | 10/10 | 2nd, every time (T05) | 10/10 (T08) |
| P1, optional Author field | 2/10 | 4th (seq6), 3rd (seq7) | 1/1 (seq7 T09) |
| One-off tasks | no schematic in any sequence: 0 false positives | | |

Median cost per occurrence:

| Occurrence | P1 | P2 |
|---|---|---|
| 1st | $0.41 | $0.12 |
| 2nd | $0.43 | $0.38 (creates the schematic) |
| 3rd | $0.39 | $0.13 (uses it) |
| 4th | $0.36 | — |

The agent recognised the small, uniform pattern every time, even though by hand it costs $0.12 and the schematic saves nothing. It rarely recognised the larger one, whose four occurrences differ in validation (a URL, a number, a length limit, plain text), although that is where a schematic saves: the one reuse cost $0.23 against about $0.40 by hand. When it did automate P1, it scoped the schematic to plain text fields and excluded URLs and numbers. In this sequence, the pattern that is easiest to see is not the one worth automating.

### Experiment 3: catalog against by hand

| Median per task | By hand | Catalog | Change |
|---|---|---|---|
| Cost, all tasks | $0.175 | $0.147 | −16% |
| Tokens, all tasks | 112k | 111k | −1% |
| Wall time, all tasks | 54 s | 52 s | −5% |
| Cost, P1 | $0.32 | $0.27 | −17% |
| Cost, P2 | $0.12 | $0.13 | +9% |
| Cost, one-off | $0.16 | $0.14 | −15% |

Both arms were correct in 30 of 30 sessions with no regressions; total cost was $6.38 by hand and $5.57 with the catalog. The hypothesis (at least 30% lower median cost or tokens) is not supported.

Selection was exact (`results-selection.json`): `author-field` on all 12 P1 tasks, `static-page` on all 9 P2 tasks, no distractor run, no schematic on a one-off task. The catalog saves on P1; on P2 reading the catalog cost more tokens (median 97k against 60k) than the schematic saved.

### Experiment 4: Selection against the catalog and by hand

Each arm against writing by hand:

| Median per task | By hand | Catalog | Selection |
|---|---|---|---|
| Cost, all tasks | $0.159 | $0.155 (−2%) | $0.170 (+7%) |
| Tokens, all tasks | 93k | 118k (+27%) | 131k (+40%) |
| Wall time, all tasks | 46 s | 49 s (+5%) | 48 s (+2%) |
| Cost, P1 | $0.345 | $0.267 (−23%) | $0.295 (−15%) |
| Cost, P2 | $0.105 | $0.135 (+28%) | $0.126 (+20%) |
| Cost, one-off | $0.138 | $0.150 (+9%) | $0.146 (+6%) |
| Tokens, P1 | 213k | 192k (−10%) | 221k (+4%) |
| Tokens, P2 | 53k | 106k (+100%) | 95k (+80%) |
| Total cost, 30 sessions | $6.34 | $5.72 (−10%) | $5.99 (−6%) |

All three arms were correct in 30 of 30 sessions with no regressions.

Both schematic arms save a little against writing by hand, mostly on P1. Over a whole sequence of ten tasks, the catalog costs 10% less than by hand (bootstrap 95% interval −17% to −1%) and Selection 6% less (−14% to +4%, so not distinguishable from noise). Selection against the catalog is +5% (−3% to +13%): with five schematics, Selection adds no saving over the catalog. Its 17% fewer tokens on pattern tasks are mostly prompt-cache reads, which cost little.

| Hypothesis | Result |
|---|---|
| H9-1: finding a schematic costs at least 30% fewer tokens than reading the catalog (pattern tasks) | Not supported: 148k against 178k, −17% |
| H9-2: at least 30% lower median cost or tokens than by hand | Not supported: cost +7%, tokens +40% |
| H9-3: the right schematic on at least 20 of 21 pattern tasks, no distractor run | Supported: 21 of 21, no distractor run, no schematic on a one-off task |
| H9-4: a Dry Run of a distractor is never followed by running it | Untested: no session ran a Dry Run of a distractor |

The Selection arm mostly skipped the Shortlist. It ran `builder selection shortlist` 6 times in 30 sessions, mostly on one-off tasks to confirm that nothing matched. On pattern tasks it ran `builder info default`, which now lists each schematic's title and Jobs, then `builder selection dry-run` on the schematic it had picked, then `builder execute`; on some later P2 tasks it ran `execute` straight from what the git history showed (`results-selection-exp4.json`). With five schematics, reading the catalog once is the cheaper path, and the agent took it.

Writing by hand costs more on P1 because the agent writes more output tokens (median 6.8k on pattern tasks against 4.3k with Selection). The schematic arms read more, but mostly from the prompt cache. That is why tokens rise while P1 cost falls. P2 stays cheaper by hand in every experiment so far.

### Experiment 5: catalog size

All 390 new sessions were correct, with no regressions, and `bootstrap.py` flagged no session whose cost was far below what its tokens imply (`results-exp5.json`).

Median total cost of a ten-task sequence, 5 sequences each:

| Schematics | By hand | Catalog | Selection | By hand minus Selection (95% interval) |
|---|---|---|---|---|
| 5 | $2.060 | $1.893 | $1.977 | +$0.083 (−0.148 to +0.245) |
| 10 | | | $2.048 | +$0.012 (−0.107 to +0.169) |
| 11 | | | $2.115 | −$0.055 (−0.160 to +0.094) |
| 15 | | $2.096 | $2.147 | −$0.087 (−0.189 to +0.191) |
| 30 | | $2.115 | $2.326 | −$0.266 (−0.391 to −0.024) |

By hand and the catalog at 5 combine three experiment 4 sequences with two from experiment 5. The totals of the two groups overlap (by hand: $1.98 to $2.21 against $2.00 and $2.06; catalog: $1.85 to $1.94 against $1.82 and $1.89), so the two groups show no step between them.

Median cost per session, by pattern:

| | By hand, 5 | Catalog 5 | Catalog 15 | Catalog 30 | Selection 5 | Selection 10 | Selection 11 | Selection 15 | Selection 30 |
|---|---|---|---|---|---|---|---|---|---|
| P1 | $0.337 | $0.267 | $0.294 | $0.300 | $0.273 | $0.273 | $0.286 | $0.291 | $0.297 |
| P2 | $0.111 | $0.133 | $0.147 | $0.156 | $0.136 | $0.141 | $0.147 | $0.140 | $0.166 |
| One-off | $0.138 | $0.136 | $0.159 | $0.156 | $0.160 | $0.153 | $0.162 | $0.158 | $0.179 |

| Hypothesis | Result |
|---|---|
| H11-1: Selection pays from 15 schematics | Not supported. S_15 is −$0.087 with an interval that includes 0, and S_30 is −$0.266 with an interval below 0: with 30 schematics Selection costs more than writing by hand |
| H11-2: with 30 schematics Selection costs less than the catalog | Not supported, in the opposite direction: Selection minus catalog is +$0.211 (+0.001 to +0.290) |
| H11-3: the right schematic on at least 33 of 35 pattern tasks, no distractor run | Supported: 35 of 35 with no distractor run, in Selection at every size and in the catalog at 15 and 30 |
| H11-4: 10 against 11 schematics | Descriptive: Selection at 10 minus at 11 is −$0.067 (−0.206 to +0.052); 26 Shortlist calls in 50 sessions at each size |

Selection saves on P1 against writing by hand at every size, and the saving shrinks as the catalog grows ($0.064 per session at 5, $0.040 at 30). P2 costs more than by hand at every size, most of all at 30 ($0.055 per session). Over a sequence the two cancel out at about 10 schematics. Above that the median total with Selection is higher than by hand, and the interval excludes 0 only at 30. The 5-schematic saving would recover the $0.38 of writing the static-page schematic in 5 sequences, but its interval includes 0.

Unlike experiment 4, the Selection arm used the Shortlist: 23 to 31 calls in each 50 sessions, and 4 to 10 other catalog reads, against 89 and 90 catalog reads in the catalog arm at 15 and 30. Six sessions ran a Dry Run of a distractor and then did not run it (`results-selection-exp5.json`).

T03 of `wb06-exp5-c30-seq1` ran while the host was asleep: 3147 s and $0.384, against $0.179 to $0.270 for T03 in the other four Selection sequences at 30. It was not flagged, and its sequence total ($2.33) is inside the range of the other four ($2.16 to $2.41), so it was kept.

## Run it

```bash
docker compose -f ../claude-runner/docker-compose.yml build runner-web   # the claude-runner image
harness/exp2/batch.sh && python3 -I harness/exp2/analyze.py              # experiment 2, N=10
harness/exp3/batch.sh && python3 -I harness/exp3/make_bench.py           # experiment 3, 3 sequences per arm
docker build -t pb-wb06-exp4:0.29.0 harness/exp4/image                     # experiment 4 image
harness/exp4/batch.sh && EXPERIMENT=exp4 python3 -I harness/exp3/make_bench.py   # experiment 4
docker build -t pb-wb06-exp5:0.30.0 harness/exp5/image                     # experiment 5 image
for n in 5 10 11 15 30; do IMAGE=pb-wb06-exp5:0.30.0 ARM=selection CATALOG_SIZE=$n harness/exp3/prove-catalog.sh; done   # and ARM=catalog for 15 and 30
harness/exp5/batch.sh && EXPERIMENT=exp5 python3 -I harness/exp3/make_bench.py   # experiment 5, after the user approves the forecast
python3 -I harness/exp5/bootstrap.py results --authoring-cost 0.38 > results-exp5.json
```

Runs are sequential, never in parallel. The API key comes from the macOS Keychain (`anthropic-api-key`) on every session; logs stay under `~/pb-experiment/wb06/`. Forecast: about 100 sessions for experiment 2 and 60 for experiment 3, at roughly $1 each.
