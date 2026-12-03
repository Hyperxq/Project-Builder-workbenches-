"""One dashboard scorecard per finished task session, plus the drift record of every sequence.

Usage: python3 -I make_bench.py <runs-dir> [out-root]
<runs-dir> holds the sequences of one phase (harness/bin/batch-*.sh log them under
$HOME/pb-experiment/wb07/<phase>/runs). Each task of each finished sequence becomes
<out-root>/results/<date>_<arm>/bench.json; out-root defaults to the workbench.
Arm D is recorded as `with-schematics` and arm A as `without-schematics`, the only arms the
dashboard knows. Sweep ids are wb07-ladder-<model> (phase 1) and wb07-ad-seqN (phase 2).
Cost, tokens and wall time sum the session and its repair sessions.
<out-root>/results-drift.json lists, per sequence and task, the violations introduced (fingerprints
absent from the untouched base), the legacy violations still remaining, the repair count, whether
the task was escalated (validate still at exit 6 after the last repair) and the findings of every
validate run, so the drift curve can be drawn. Each scorecard carries the same under `drift`.
"""

import json
import os
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

WB = Path(__file__).resolve().parents[1]
RUNS = Path(sys.argv[1])
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else WB
ARM = {"A": "without-schematics", "D": "with-schematics"}
SEQUENCE = json.loads((WB / "harness/tasks/sequence.json").read_text())
CONTEXT = {
    "host_os": f"macOS (Darwin {os.uname().release}) · Apple Silicon",
    "harness": "one headless agent per task: claude -p --bare --dangerously-skip-permissions, one container per sequence, sequences sequential",
    "container": "pb-wb07 image (claude-runner, Claude Code 2.1.308, PostgreSQL 15) · pbuilder CLI 0.29.0 · @pbuilder/sdk 0.27.0",
}


def read_json(path, default):
    try:
        return json.loads(path.read_text() or "null") or default
    except (OSError, ValueError):
        return default


def sweep_id(name):
    match = re.fullmatch(r"(wb07-ad)-[AD]-(seq\d+)", name)
    return f"{match[1]}-{match[2]}" if match else name


def phase(name):
    return "ladder" if name.startswith("wb07-ladder") else "ad" if name.startswith("wb07-ad") else "other"


def attempts(tdir):
    return sorted((p for p in tdir.glob("attempt-*") if p.is_dir()), key=lambda p: int(p.name.split("-")[1]))


def summed_usage(results):
    total = {}
    for result in results:
        for key, value in (result.get("usage") or {}).items():
            if isinstance(value, (int, float)) and not isinstance(value, bool):
                total[key] = total.get(key, 0) + value
    return total


def validate_runs(tdir):
    runs = []
    for att in attempts(tdir):
        exit_file = att / "validate.exit"
        if not exit_file.exists():
            continue
        findings = read_json(att / "validate.json", {}).get("result", {}).get("findings", [])
        runs.append(
            {
                "attempt": int(att.name.split("-")[1]),
                "exit": int(exit_file.read_text()),
                "findings": [{k: f.get(k) for k in ("rule", "path", "message", "severity")} for f in findings],
            }
        )
    return runs


count = 0
# Each phase is a separate call, so rows of sequences outside this runs dir are kept.
mine = {p.name for p in RUNS.iterdir() if p.is_dir()}
drift = [row for row in read_json(OUT / "results-drift.json", []) if row.get("sequence") not in mine]
for seq in sorted(p for p in RUNS.iterdir() if p.is_dir()):
    if not (seq / "complete").exists():
        continue
    meta = read_json(seq / "meta.json", {})
    arm = meta["arm"]
    sweep = sweep_id(seq.name)
    for task in SEQUENCE:
        tdir = seq / task["id"]
        if not (tdir / "checks.json").exists():
            continue
        checks = json.loads((tdir / "checks.json").read_text())
        atts = attempts(tdir)
        results = [read_json(a / "result.json", {}) for a in atts]
        walls = [int((a / "wall_seconds").read_text()) for a in atts]
        validates = validate_runs(tdir)
        repairs = len(atts) - 1
        escalated = (tdir / "escalated").exists()
        final_validate_ok = bool(validates) and validates[-1]["exit"] == 0
        started = datetime.fromtimestamp(os.stat(tdir).st_birthtime, timezone.utc)
        patch = (tdir / "diff.patch").read_text()
        files = re.split(r"^diff --git ", patch, flags=re.M)[1:]
        added = sum(1 for f in files for l in f.splitlines() if l.startswith("+") and not l.startswith("+++"))
        removed = sum(1 for f in files for l in f.splitlines() if l.startswith("-") and not l.startswith("---"))
        first = results[0] if results else {}
        gates = [
            *({"gate": g, "pass": v == "pass", "seconds": None} for g, v in checks["gates"].items()),
            {"gate": "hidden tests", "pass": checks["hidden"].get(task["id"]) == "pass", "seconds": None},
            {"gate": "no regressions", "pass": not checks["regressions"], "seconds": None},
        ]
        if arm == "D":
            gates.append({"gate": "builder validate", "pass": final_validate_ok, "seconds": None})
        bench = {
            "date": started.isoformat().replace("+00:00", "Z"),
            "arm": ARM[arm],
            "task": f"{task['id']} ({task['kind']})",
            "run": {
                "sweep_id": sweep,
                "protocol_version": f"harness/bin/run-sequence.sh {arm} · task harness/tasks/{task['prompt']}",
                "attempt": 1,
                "context": CONTEXT,
            },
            "agent": {
                "model": "reference" if meta.get("agent") == "reference" else next(iter(first.get("modelUsage") or {}), meta.get("model")),
                "exit_code": 0 if all(r.get("subtype") in ("success", "reference") for r in results) and results else 1,
                "wall_seconds": sum(walls),
                "api_seconds": round(sum(r.get("duration_api_ms", 0) for r in results) / 1000),
                "num_turns": sum(r.get("num_turns") or 0 for r in results),
                "tokens": summed_usage(results),
                "cost_usd": round(sum(r.get("total_cost_usd") or 0 for r in results), 6),
                "session_id": first.get("session_id"),
            },
            "definition_of_done": {"first_attempt_pass": checks["correct"], "gates": gates},
            "drift": {
                "violations_introduced": checks["violations"],
                "legacy_remaining": checks.get("legacy_remaining"),
                "repairs": repairs if arm == "D" else None,
                "escalated": escalated,
            },
            "output": {"files_created": sum(1 for f in files if "\nnew file mode" in f.split("@@", 1)[0]), "loc_delta": added - removed},
        }
        stamp = started
        while (target := OUT / "results" / f"{stamp.strftime('%Y-%m-%d_%H-%M')}_{ARM[arm]}").exists():
            stamp += timedelta(minutes=1)
        target.mkdir(parents=True)
        (target / "bench.json").write_text(json.dumps(bench, indent=2) + "\n")
        (target / "agent-report.md").write_text(str(first.get("result", "")).rstrip() + "\n")
        count += 1
        drift.append(
            {
                "phase": phase(seq.name),
                "sequence": seq.name,
                "sweep_id": sweep,
                "arm": arm,
                "model": bench["agent"]["model"],
                "task": task["id"],
                "kind": task["kind"],
                "correct": checks["correct"],
                "regressions": checks["regressions"],
                "violations": checks["violations"],
                "legacy_remaining": checks.get("legacy_remaining"),
                "violation_details": checks.get("violation_details", []),
                "repairs": repairs if arm == "D" else None,
                "escalated": escalated,
                "validate": validates,
            }
        )

(OUT / "results-drift.json").write_text(json.dumps(drift, indent=2) + "\n")
print(count, "scorecards;", len(drift), "drift rows ->", OUT)
