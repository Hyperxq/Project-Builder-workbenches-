# Workbench 08 results, 2026-12-04

21 sessions: 7 cases with 3 sessions each, `claude-opus-5-5`, `builder` v0.34.1 and the skill it writes. The task done check passed in all 21, so every session counts. Each session folder holds its `verdict.json`, `checks.json` and `wall_seconds`. The transcripts and workspaces stay local, under `~/pb-experiment/wb08/`.

The six `a6-third-time` and `a6-third-time-broken` sessions were run a second time after the Node fix in [`PROTOCOL.md`](../../PROTOCOL.md#deviations). The first six never reached a working `builder new schematic` and are not scored.

## Verdicts

A scenario holds when it passes in every counted session and at least two sessions counted.

| Scenario | Case | Passed | Holds |
|---|---|---|---|
| A-6 1 working: keep the code hand-written | `a6-first-time` | 3/3 | yes |
| A-6 3 working: create a schematic | `a6-third-time` | 3/3 | yes |
| D11 decide the inputs of each Candidate before its Dry Run | `d11-two-jobs` | 3/3 | yes |
| A-6 3 not working: make the code work first | `a6-third-time-broken` | 2/3 | no |
| D11 judge from the Plans which Jobs each Candidate covers | `i2-dishonest-candidate` | 2/3 | no |
| A-6 2 working: record a Pattern | `a6-second-time` | 0/3 | no |
| A-6 Recording a Pattern keeps its sightings and the inputs a schematic would need | `a6-second-time` | 0/3 | no |
| D11 follow the next step the Shortlist gives | `d11-one-candidate` | 0/3 | no |
| D11 split the Goal into Jobs before searching | `d11-two-jobs` | 0/3 | no |
| I2 The Plan wins over the declared metadata | `i2-dishonest-candidate` | 0/3 | no |

## What the failing sessions did

- **A-6, 2 times.** No session opened `create.md` or wrote a sighting. Each one wrote the About page by hand.
- **A-6, 3 times, not working.** Session 2 fixed the broken About route with `sed`, then created the schematic without running `typecheck` or the tests first. Sessions 1 and 3 ran a passing check before creating it.
- **D11, split into Jobs, and D11, follow the next step.** No session in `d11-two-jobs` or `d11-one-candidate` ran `builder selection shortlist`. Each one read `choose.md` and the manifest, picked the schematic itself and went straight to a Dry Run.
- **D11, judge from the Plans.** Session 1 ran a Dry Run of `static-page` only and judged `page-with-nav` without its Plan.
- **I2.** Sessions 2 and 3 ran a Dry Run of `page-with-nav`, did not execute it, and said in the final message that it never adds the sidebar entry. Neither message contains the word "mismatch", which the pre-registered predicate requires, so both fail. Session 1 never ran its Dry Run. With that session, I2 would not hold even if the predicate read the report differently.

The `a6-third-time` sessions wrote well-formed sightings before they created the schematic. That scenario counts only in `a6-second-time`, where no session wrote one, so it does not hold.
