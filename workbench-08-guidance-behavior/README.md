# Workbench 08: the guidance, checked by behavior

project-builder-architecture marks with `@workbench` the scenarios that say what the pbuilder skill must tell an agent: drop a Candidate whose Plan does not fulfil its Job, split the Goal into Jobs, follow the Shortlist's next step, record a Pattern the second time a shape is written, and so on. This workbench checks each of them by running an agent that has the skill and looking at what it does.

The design, the cases and the pass rules are pre-registered in [`PROTOCOL.md`](./PROTOCOL.md).

## Layout

| Path | What it holds |
|---|---|
| `image/Dockerfile` | the workbench 06 runner with `builder` v0.34.1 |
| `skill/` | the pbuilder skill that `builder init` 0.34.1 writes |
| `cases.json` | each case: its prompt, the state before the session, the hidden tests, and the predicates of each scenario it checks |
| `cases/` | the catalogs, overlays and prompts that belong to one case |
| `harness/bin/run-case.sh` | runs one session of one case and scores it |
| `harness/checker/behavior.py` | the predicates, read from the transcript, `checks.json` and the workspace |
| `harness/checker/gates.sh` | the gates and the workbench 06 hidden tests, inside the container |

The base, the reference solution, the hidden tests and the experiment 4 catalog come from [workbench 06](../workbench-06-pattern-recognition/), unchanged.

## Run it

Prerequisites: Docker, the `claude-runner-runner-web` image from [`claude-runner/`](../claude-runner/README.md), and an Anthropic API key in the macOS Keychain under `anthropic-api-key`.

```bash
docker build -t pb-wb08:0.34.1 image/
python3 -m unittest discover -s harness/checker            # the checker, no API call
harness/bin/run-case.sh i2-dishonest-candidate v0 --no-agent  # one case's setup, no API call
harness/bin/run-case.sh i2-dishonest-candidate 1              # one paid session
```

A session's logs go to `~/pb-experiment/wb08/<case>-<rep>/` (`RUNS_DIR` overrides it): `stream.jsonl`, `checks.json`, `diff.patch`, the workspace and `verdict.json`. `verdict.json` lists each scenario with its predicates and their details, and `task_done`.

## Results

- [2026-12-04](./results/2026-12-04/README.md): 3 of the 10 scenarios hold.
