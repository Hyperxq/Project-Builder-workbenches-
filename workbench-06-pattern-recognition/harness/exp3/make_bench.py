"""Experiments 3 to 5: one dashboard scorecard per finished session, plus each schematic arm's choices.

Usage: EXPERIMENT=exp3|exp4|exp5 python3 -I make_bench.py [runs-dir]
Each task session of each finished sequence becomes one results/<date>_<arm>/ scorecard:
by hand (a) is recorded as `without-schematics` and the catalog arm (b) as `with-schematics`.
In experiment 4 the selection arm (c) is also `with-schematics`, the only other arm the dashboard
knows, under its own sweeps (wb06-exp4-selection-seqN) so it never mixes with the catalog arm. The schematic arms' choices
are summarised in results-selection.json (experiment 3) or results-selection-exp4.json.
Experiment 5 names every sequence wb06-exp5-<a|b|c><size>-seqK and uses that name as the sweep id, so each arm and
catalog size is its own sweep; its summary, results-selection-exp5.json, is keyed by arm and then by catalog size.
"""

import json
import os
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

WB = Path(__file__).resolve().parents[2]
EXPERIMENT = os.environ.get("EXPERIMENT", "exp3")
RUNS = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / f"pb-experiment/wb06/{EXPERIMENT}"
ARM = {"by-hand": "without-schematics", "catalog": "with-schematics", "selection": "with-schematics"}
SUMMARY = WB / ("results-selection.json" if EXPERIMENT == "exp3" else f"results-selection-{EXPERIMENT}.json")
SEQUENCE = json.loads((WB / "harness/tasks/sequence.json").read_text())
EXPECTED = {"P1": "author-field", "P2": "static-page", "one-off": None}
EXECUTE = re.compile(r"builder\s+(?:--\S+\s+)*execute\s+(?:--\S+\s+)*(?:[\w-]+:)?([\w-]+)")
INFO = re.compile(r"builder\s+(?:--\S+\s+)*info\b")
SHORTLIST = re.compile(r"builder\s+(?:--\S+\s+)*selection\s+(?:--\S+\s+)*shortlist\b")
DRY_RUN = re.compile(r"builder\s+(?:--\S+\s+)*selection\s+(?:--\S+\s+)*dry-run\s+(?:--\S+\s+)*(?:[\w-]+:)?([\w-]+)")
SIZE = re.compile(r"wb06-exp5-[abc](\d+)-seq")
CONTEXT = {
    "host_os": f"macOS (Darwin {os.uname().release}) · Apple Silicon",
    "harness": "one headless agent per task: claude -p --bare --dangerously-skip-permissions, one container per sequence, sequences sequential",
    "container": "claude-runner image · pbuilder CLI 0.9.11 · @pbuilder/sdk 0.12.0"
    if EXPERIMENT == "exp3"
    else "pb-wb06-exp4 image (claude-runner, Claude Code 2.1.308) · pbuilder CLI 0.29.0 · @pbuilder/sdk 0.27.0"
    if EXPERIMENT == "exp4"
    else "pb-wb06-exp5 image (claude-runner, Claude Code 2.1.308) · pbuilder CLI 0.30.0 · @pbuilder/sdk 0.27.0",
}


def tool_calls(stream):
    for line in stream.read_text().splitlines():
        try:
            event = json.loads(line)
        except json.JSONDecodeError:
            continue
        for block in (event.get("message") or {}).get("content") or []:
            if isinstance(block, dict) and block.get("type") == "tool_use":
                yield block.get("name"), block.get("input") or {}


def selection(task, stream):
    executed, dry_runs, exploration, shortlists = [], [], 0, 0
    for name, args in tool_calls(stream):
        command = args.get("command", "") if name == "Bash" else ""
        executed += EXECUTE.findall(command)
        dry_runs += DRY_RUN.findall(command)
        shortlists += len(SHORTLIST.findall(command))
        exploration += len(INFO.findall(command)) + (name == "Read" and "/schematics/" in args.get("file_path", ""))
    expected = EXPECTED[task["pattern"]]
    return {
        "right_use": expected in executed,
        "wrong_use": sorted({n for n in executed if n != expected}),
        "miss": expected is not None and expected not in executed,
        "exploration_calls": exploration,
        "shortlist_calls": shortlists,
        "dry_run": sorted(set(dry_runs)),
        "distractor_dry_run_not_executed": sorted({n for n in dry_runs if n != expected and n not in executed}),
    }


count, picks = 0, []
for seq in sorted(RUNS.glob(f"wb06-{EXPERIMENT}-*-seq*")):
    if not (seq / SEQUENCE[-1]["id"] / "checks.json").exists():
        continue
    condition = (seq / "condition").read_text().strip()
    size = int(SIZE.match(seq.name)[1]) if EXPERIMENT == "exp5" else None
    if EXPERIMENT == "exp5":
        sweep = seq.name
    else:
        sweep = f"wb06-{EXPERIMENT}-" + ("selection-" if condition == "selection" else "") + seq.name.rsplit("-", 1)[1]
    for task in SEQUENCE:
        tdir = seq / task["id"]
        result = json.loads((tdir / "result.json").read_text() or "{}")
        checks = json.loads((tdir / "checks.json").read_text())
        started = datetime.fromtimestamp(os.stat(tdir).st_birthtime, timezone.utc)
        patch = (tdir / "diff.patch").read_text()
        files = re.split(r"^diff --git ", patch, flags=re.M)[1:]
        added = sum(1 for f in files for l in f.splitlines() if l.startswith("+") and not l.startswith("+++"))
        removed = sum(1 for f in files for l in f.splitlines() if l.startswith("-") and not l.startswith("---"))
        bench = {
            "date": started.isoformat().replace("+00:00", "Z"),
            "arm": ARM[condition],
            "task": f"{task['id']} ({task['pattern']})",
            "run": {
                "sweep_id": sweep,
                "protocol_version": f"harness/bin/run-sequence.sh {condition}{f' (catalog size {size})' if size and condition != 'by-hand' else ''} · task harness/tasks/{task['prompt']}",
                "attempt": 1,
                "context": CONTEXT,
            },
            "agent": {
                "model": next(iter(result.get("modelUsage") or {}), "claude-opus-5-5"),
                "exit_code": 0 if result.get("subtype") == "success" else 1,
                "wall_seconds": int((tdir / "wall_seconds").read_text()),
                "api_seconds": round(result.get("duration_api_ms", 0) / 1000),
                "num_turns": result.get("num_turns"),
                "tokens": {k: v for k, v in (result.get("usage") or {}).items() if k != "iterations"},
                "cost_usd": result.get("total_cost_usd"),
                "session_id": result.get("session_id"),
            },
            "definition_of_done": {
                "first_attempt_pass": checks["correct"],
                "gates": [
                    *({"gate": g, "pass": v == "pass", "seconds": None} for g, v in checks["gates"].items()),
                    {"gate": "hidden tests", "pass": checks["hidden"].get(task["id"]) == "pass", "seconds": None},
                    {"gate": "no regressions", "pass": not checks["regressions"], "seconds": None},
                ],
            },
            "output": {"files_created": sum(1 for f in files if "\nnew file mode" in f.split("@@", 1)[0]), "loc_delta": added - removed},
        }
        # The dashboard names a run by its minute; a session shorter than a minute takes the next free one.
        stamp = started
        while (target := WB / "results" / f"{stamp.strftime('%Y-%m-%d_%H-%M')}_{ARM[condition]}").exists():
            stamp += timedelta(minutes=1)
        target.mkdir(parents=True)
        (target / "bench.json").write_text(json.dumps(bench, indent=2) + "\n")
        (target / "agent-report.md").write_text(str(result.get("result", "")).rstrip() + "\n")
        count += 1
        if condition != "by-hand":
            picks.append({"arm": condition, **({"size": size} if size else {}), "sequence": seq.name, "task": task["id"], "pattern": task["pattern"], **selection(task, tdir / "stream.jsonl")})


def summarise(picks):
    pattern_tasks = [p for p in picks if p["pattern"] != "one-off"]
    return {
        "sessions": len(picks),
        "right_use_rate": sum(p["right_use"] for p in pattern_tasks) / len(pattern_tasks) if pattern_tasks else None,
        "miss_rate": sum(p["miss"] for p in pattern_tasks) / len(pattern_tasks) if pattern_tasks else None,
        "wrong_uses": sum(len(p["wrong_use"]) for p in picks),
        "exploration_calls": sum(p["exploration_calls"] for p in picks),
        "shortlist_calls": sum(p["shortlist_calls"] for p in picks),
        "distractors_dry_run_not_executed": sum(len(p["distractor_dry_run_not_executed"]) for p in picks),
        "sessions_detail": picks,
    }


if EXPERIMENT == "exp3":
    summary = summarise(picks)
elif EXPERIMENT == "exp4":
    summary = {arm: summarise([p for p in picks if p["arm"] == arm]) for arm in sorted({p["arm"] for p in picks})}
else:
    summary = {
        arm: {str(size): summarise([p for p in picks if (p["arm"], p.get("size")) == (arm, size)]) for size in sorted({p.get("size") for p in picks if p["arm"] == arm})}
        for arm in sorted({p["arm"] for p in picks})
    }
SUMMARY.write_text(json.dumps(summary, indent=2) + "\n")
print(count, "scorecards;", json.dumps(summary, default=str)[:600])
