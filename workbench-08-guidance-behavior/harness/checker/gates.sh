#!/usr/bin/env bash
# Usage: gates.sh <repo> <tests-dir> <out-dir> <task-id>...
# Runs inside a case's container after its session: the three gates, then the hidden
# tests of the named workbench 06 tasks. Leaves the repository as it found it and writes
# <out-dir>/checks.json.
set -uo pipefail

repo=$1 tests=$2 out=$3; shift 3
hidden=src/__checker__
mkdir -p "$out"
cd "$repo"

gate() { pnpm "$1" > "$out/gate-$1.log" 2>&1 && echo pass || echo fail; }
typecheck=$(gate typecheck)
lint=$(gate lint)
test_run=$(gate test:run)

mkdir -p "$hidden"
for id in "$@"; do cp "$tests/$id.test.tsx" "$hidden/"; done
pnpm exec vitest run "$hidden" --reporter=json --outputFile="$out/hidden.json" > "$out/hidden.log" 2>&1
rm -rf "$hidden"

python3 -I - "$out" "$typecheck" "$lint" "$test_run" "$@" <<'PY'
import json, sys
from pathlib import Path
out, typecheck, lint, test_run, *tasks = sys.argv[1:]
hidden = {t: "fail" for t in tasks}
report = Path(out, "hidden.json")
for f in json.loads(report.read_text())["testResults"] if report.exists() else []:
    tid = Path(f["name"]).name.split(".")[0]
    hidden[tid] = "pass" if f["assertionResults"] and all(a["status"] == "passed" for a in f["assertionResults"]) else "fail"
checks = {"gates": {"typecheck": typecheck, "lint": lint, "test_run": test_run}, "hidden": hidden}
Path(out, "checks.json").write_text(json.dumps(checks, indent=2) + "\n")
print(json.dumps(checks))
PY
