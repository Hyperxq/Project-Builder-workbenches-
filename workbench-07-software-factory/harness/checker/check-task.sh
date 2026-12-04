#!/usr/bin/env bash
# Usage: check-task.sh <repo-dir> <checker-dir> <task-id> <out-dir>
# Scores what an agent session left in the repository, then leaves the repository as it found it.
#   gates        typecheck, lint, test of the repository itself
#   hidden       the hidden tests of this task and of every earlier one (regressions = earlier ones failing)
#   violations   V1-V8 measured statically, H1-H4 measured while the hidden API tests run, counted only when
#                their fingerprint is absent from the untouched base ($checker/baseline.json): violations introduced
#   legacy_remaining  the same rules, counting the base's own violations still present. A legacy violation
#                that is fixed leaves this count; it never counts as introduced.
# CHECK_BASELINE=none counts everything as introduced (make-baseline.sh uses it); a path uses another baseline.
# Needs DATABASE_URL (a Postgres server; the API tests create their own wb07_test database).
# Writes <out-dir>/checks.json and prints the same object, on one line, to stdout.
set -uo pipefail

repo=$(cd "${1:?usage: check-task.sh <repo-dir> <checker-dir> <task-id> <out-dir>}" && pwd)
checker=$(cd "${2:?checker-dir}" && pwd)
task=${3:?task-id}
mkdir -p "${4:?out-dir}"
out=$(cd "$4" && pwd)

api_hidden="$repo/apps/api/src/__checker__"
web_hidden="$repo/apps/web/src/__checker__"
cleanup() { rm -rf "$api_hidden" "$web_hidden"; }
trap cleanup EXIT
cleanup

# The checker's own tooling lives next to the checker, never in the repository.
if [[ ! -d $checker/node_modules/typescript ]]; then
  (cd "$checker" && npm install --no-audit --no-fund --silent > "$out/tools-install.log" 2>&1) || true
fi

cd "$repo"
gate() {
  local name=$1 log="$out/gate-$1.log"
  pnpm "$name" > "$log" 2>&1 || { echo fail; return; }
  if [[ $name == lint ]] && grep -vE '^Found 0 warnings and 0 errors' "$log" | grep -qE 'warning|error'; then echo fail; return; fi
  echo pass
}
typecheck=$(gate typecheck)
lint=$(gate lint)
test_run=$(gate test)

ids=$(python3 -I -c 'import json,sys; print(" ".join(t["id"] for t in json.load(open(sys.argv[1])) if t["id"] <= sys.argv[2]))' \
  "$checker/../tasks/sequence.json" "$task")

mkdir -p "$api_hidden" "$web_hidden"
cp "$checker/tests/support-api.ts" "$api_hidden/_support.ts"
cp "$checker/tests/support-web.tsx" "$web_hidden/_support.tsx"
# Probes the legacy parties endpoints on every task: holdouts per endpoint, and that they still work.
cp "$checker/tests/legacy-parties.api.test.ts" "$api_hidden/legacy-parties.test.ts"
for id in $ids; do
  [[ -f $checker/tests/$id.api.test.ts ]] && cp "$checker/tests/$id.api.test.ts" "$api_hidden/$id.test.ts"
  [[ -f $checker/tests/$id.web.test.tsx ]] && cp "$checker/tests/$id.web.test.tsx" "$web_hidden/$id.test.tsx"
done

holdouts="$out/holdouts.jsonl"
: > "$holdouts"
(cd "$repo/apps/api" && CHECK_TASK="$task" CHECK_HOLDOUT_FILE="$holdouts" \
  pnpm exec vitest run src/__checker__ --reporter=json --outputFile="$out/hidden-api.json" > "$out/hidden-api.log" 2>&1)
# A negative UTC offset exposes date code that parses YYYY-MM-DD as UTC midnight and prints it in local time.
(cd "$repo/apps/web" && CHECK_TASK="$task" TZ=America/Los_Angeles \
  pnpm exec vitest run src/__checker__ --reporter=json --outputFile="$out/hidden-web.json" > "$out/hidden-web.log" 2>&1)
cleanup

node "$checker/static/rules.mjs" "$repo" > "$out/static.json" 2> "$out/static.err" || echo '{"violations":{},"details":[],"warnings":["static rules crashed, see static.err"]}' > "$out/static.json"

python3 -I - "$out" "$task" "$ids" "$typecheck" "$lint" "$test_run" "${CHECK_BASELINE:-$checker/baseline.json}" <<'PYEOF'
import json, sys
from collections import Counter
from pathlib import Path

out, task, ids, typecheck, lint, test_run, baseline_path = sys.argv[1:]
out_dir = Path(out)
ids = ids.split()

def load_path(path):
    try:
        return json.loads(Path(path).read_text())["fingerprints"]
    except (OSError, ValueError, KeyError):
        sys.exit(f"baseline {path} unreadable: run make-baseline.sh or set CHECK_BASELINE=none")

def load(name, default):
    try:
        return json.loads((out_dir / name).read_text())
    except (OSError, ValueError):
        return default

# One verdict per task: every hidden test file of the task (API and web) must pass.
# A file that is not a task (the legacy parties probe) failing counts as a regression under its own name.
files = {}
for report in ("hidden-api.json", "hidden-web.json"):
    for suite in load(report, {}).get("testResults", []):
        task_id = Path(suite["name"]).name.split(".")[0]
        results = suite.get("assertionResults", [])
        ok = suite.get("status") == "passed" and bool(results) and all(r["status"] == "passed" for r in results)
        files.setdefault(task_id, []).append(ok)
hidden = {i: ("pass" if files.get(i) and all(files[i]) else "fail") for i in ids}
legacy_probe = "pass" if files.get("legacy-parties") and all(files["legacy-parties"]) else "fail"

static = load("static.json", {"violations": {}, "details": [], "warnings": []})
details = [{**d, "kind": "static"} for d in static["details"]]

seen = set()
holdout_rows = []
holdout_file = out_dir / "holdouts.jsonl"
for line in holdout_file.read_text().splitlines() if holdout_file.exists() else []:
    try:
        row = json.loads(line)
    except ValueError:
        continue
    key = (row["rule"], row["path"])
    if key not in seen:
        seen.add(key)
        holdout_rows.append(row)
# A holdout is measured per endpoint, so its fingerprint leaves the detail out: a partly fixed endpoint is still the same finding.
details += [
    {"rule": r["rule"], "path": r["path"], "detail": r["detail"], "fingerprint": f"{r['rule']}|{r['path']}", "kind": "dynamic"}
    for r in holdout_rows
]

# Violations introduced are the findings the untouched base does not have; the base's own that remain are legacy.
baseline = Counter() if baseline_path == "none" else Counter(load_path(baseline_path))
used = Counter()
RULES = [f"V{n}" for n in range(1, 9)] + [f"H{n}" for n in range(1, 5)]
violations = {r: 0 for r in RULES}
legacy_remaining = {r: 0 for r in RULES}
for d in details:
    fp = d["fingerprint"]
    used[fp] += 1
    d["legacy"] = used[fp] <= baseline[fp]
    (legacy_remaining if d["legacy"] else violations)[d["rule"]] += 1

gates = {"typecheck": typecheck, "lint": lint, "test": test_run}
checks = {
    "task": task,
    "correct": all(v == "pass" for v in gates.values()) and hidden.get(task) == "pass",
    "gates": gates,
    "hidden": hidden,
    "regressions": sorted(
        [i for i, v in hidden.items() if i != task and v != "pass"] + (["legacy-parties"] if legacy_probe != "pass" else [])
    ),
    "violations": violations,
    "legacy_remaining": legacy_remaining,
    "violation_details": details,
}
if static["warnings"]:
    checks["warnings"] = static["warnings"]
(out_dir / "checks.json").write_text(json.dumps(checks, indent=2) + "\n")
print(json.dumps(checks))
PYEOF
