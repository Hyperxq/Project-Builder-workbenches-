#!/usr/bin/env bash
# Usage: batch.sh [reps]
# Every case of cases.json, rep by rep, one session at a time and never in parallel:
# containers side by side make vitest hooks time out. caffeinate keeps the Mac awake,
# since a sleep mid-session also times the hooks out. A case whose log directory already
# exists is skipped, so an interrupted batch resumes where it stopped.
set -uo pipefail

wb=$(cd "$(dirname "$0")/../.." && pwd)
reps=${1:-3}
logs=${RUNS_DIR:-$HOME/pb-experiment/wb08}
cases=$(python3 -I -c 'import json,sys; print(" ".join(c["id"] for c in json.load(open(sys.argv[1]))))' "$wb/cases.json")

for rep in $(seq 1 "$reps"); do
  for case_id in $cases; do
    [[ -e $logs/$case_id-$rep ]] && continue
    echo "$(date -u +%H:%M:%S) $case_id-$rep start"
    caffeinate -i "$wb/harness/bin/run-case.sh" "$case_id" "$rep" || echo "$case_id-$rep failed: exit $?"
  done
done
echo "$(date -u +%H:%M:%S) batch done"
