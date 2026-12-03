# Experiment 4, arm C on CLI 0.34.1: does pointing to facts cost more?

**Registered before any run.** Roadmap Project-Builder-Schematics/project-builder-architecture#196, axis C: the pbuilder skill stopped copying CLI and SDK facts. It now points to `builder --help`, `builder info` and the error suggestions, and `create.md` sends the agent to each dialect's own guide. A skill that copies facts gives the agent the answer in a file it has already read. A skill that points to them makes the agent run a command to get it. This rerun measures what that costs in sessions.

## Design

Experiment 4 arm C (`selection`) again, with two changes:

- **Binary:** `builder` 0.34.1 in place of 0.29.0. The image is `pb-wb08:0.34.1`: the same runner with Claude Code 2.1.308, plus Node 25.9.0 under `NODE_BINARY` so that `builder new schematic` can run the SDK's codegen ([workbench 08 PROTOCOL](../../../workbench-08-guidance-behavior/PROTOCOL.md#deviations)).
- **Skill:** the skill `builder init` 0.34.1 writes (`SKILL_DIR`, by default workbench 08's `skill/`, which is byte-identical to it). It replaces the 0.29.0 skill of `harness/exp4/catalog`.

Everything else matches experiment 4 arm C: the catalog's manifest and schematics, the context `harness/exp4/context-selection.md`, the tasks T01 to T10 in `sequence.json` order, the checker, the model `claude-opus-5-5` and `--max-budget-usd 10`. There are 3 sequences, `wb06-exp4-c-0.34.1-seq1` to `seq3`, run one at a time.

The comparison is against the three experiment 4 arm C sequences (`wb06-exp4-c-seq1` to `seq3`, 2026-12-02). The CLI also changed between 0.29.0 and 0.34.1: Shortlist inputs, `rest` and `next_step` came in 0.30.0. So the result measures the 0.34.1 skill and CLI together against 0.29.0. It does not isolate the wording.

## Measures

Each value comes from a session's `result.json` and the checker, as in experiment 4:

1. Correctness: sessions scored correct by `check-task.sh`, and regressions. Correctness must be no worse than experiment 4 arm C (30 of 30).
2. Cost: median `cost_usd` per task and total cost per sequence. Median `tokens_all` per task, and output tokens.
3. Lookups: the number of `builder --help`, `builder <command> --help` and `builder info` calls per session. This is the price of pointing to facts.

## Question and reading

Question: is arm C on 0.34.1 no more than 10% more expensive per task (median `cost_usd`) than on 0.29.0, with correctness no worse? If so, pointing to facts costs no measurable money. If the median cost is more than 10% higher, the lookups count shows whether the new help calls explain it. With N = 3 sequences, a difference smaller than about 10% is not distinguishable from session noise. Experiment 4 showed per-sequence spreads of that order.

## Run

```bash
harness/exp4-axis-c/batch.sh    # 3 sequences, ~30 sessions, logs under ~/pb-experiment/wb06/exp4-axis-c
```

## Result (2026-12-04)

`compare.py` writes `compare.json`. Both runs were correct in 30 of 30 sessions, with no regressions.

| | 0.29.0 (experiment 4) | 0.34.1 |
|---|---|---|
| Median cost per task | $0.170 | $0.194 (+13.9%) |
| Median cost, pattern tasks (21) | $0.225 | $0.225 |
| Median cost, one-off tasks (9) | $0.146 | $0.151 |
| Total cost per sequence | $1.91, $2.00, $2.07 | $1.93, $2.02, $2.09 |
| Median `tokens_all` per task | 130.8k | 118.2k |
| Median output tokens per task | 3.7k | 4.0k |
| `builder --help` and `builder info` calls | 21 in 17 sessions | 5 in 4 sessions |

By the registered criterion, the answer is no: the median cost per task rose 13.9%, above the 10% line. The other measures do not point to a cost from pointing to facts. Over three sequences the total differs by less than 1% ($5.99 against $6.03), and the median of the pattern tasks is the same. The help and `info` calls fell from 21 to 5, so the agent did not make up with extra lookups for the facts the skill no longer copies. This run cannot say what moved the overall median.
