#!/usr/bin/env bash
# Replays the reference solutions T01..T18 in order on a fresh copy of base and runs the
# gates after each one. Prints one pass/fail line per task, then the total wall time.
# Needs DATABASE_URL (a Postgres server; the API tests create their own wb07_test database).
# Usage: validate.sh [work-dir]   (default: a new mktemp -d, kept so logs can be read)
set -uo pipefail

here=$(cd "$(dirname "$0")" && pwd)
wb=$(cd "$here/../.." && pwd)
work=${1:-$(mktemp -d)}
repo="$work/repo"
logs="$work/logs"
mkdir -p "$repo" "$logs"

tar -c -C "$wb/base" --exclude node_modules . | tar -x -C "$repo"
(cd "$repo" && pnpm install --frozen-lockfile > "$logs/install.log" 2>&1) || {
  echo "FAIL install (see $logs/install.log)"
  exit 1
}

gate() {
  (cd "$repo" && pnpm typecheck > "$logs/$1.typecheck.log" 2>&1) || { echo typecheck; return 1; }
  (cd "$repo" && pnpm lint > "$logs/$1.lint.log" 2>&1 && ! grep -vE '^Found 0 warnings and 0 errors' "$logs/$1.lint.log" | grep -qE 'warning|error') || { echo lint; return 1; }
  (cd "$repo" && pnpm test > "$logs/$1.test.log" 2>&1) || { echo test; return 1; }
}

failed=0
for task in $(python3 -I -c 'import json,sys; print(" ".join(t["id"] for t in json.load(open(sys.argv[1]))))' "$wb/harness/tasks/sequence.json"); do
  t0=$(date +%s)
  if ! "$here/apply.sh" "$repo" "$task" > "$logs/$task.apply.log" 2>&1; then
    echo "$task FAIL apply (see $logs/$task.apply.log)"
    failed=1
    break
  fi
  if step=$(gate "$task"); then
    echo "$task PASS ($(($(date +%s) - t0))s)"
  else
    echo "$task FAIL $step (see $logs/$task.$step.log)"
    failed=1
    break
  fi
done

echo "total ${SECONDS}s, work dir $work"
exit $failed
