#!/usr/bin/env bash
# Runs experiment 5, one sequence at a time and never in parallel: parallel containers compete
# for CPU, tests slow down and agents spend paid turns on timeouts. Round K runs sequence K of
# arm C at 5, 10, 11, 15 and 30 and of arm B at 15 and 30 (seven catalogs); rounds 4 and 5 also run
# arms A and B at 5, whose sequences 1 to 3 are experiment 4's. The catalog that goes first rotates
# every round. A finished sequence is skipped, an incomplete one is refused, and a failed one does not
# stop the batch. Prints the forecast first; FORECAST_ONLY=1 prints it and stops.
set -uo pipefail

seqs=${SEQS:-5}
usd_per_session=0.20 # estimate from experiment 4, see PROTOCOL.md
runs=${RUNS_DIR:-$HOME/pb-experiment/wb06/exp5}
bin=$(cd "$(dirname "$0")/../bin" && pwd)
export IMAGE=${IMAGE:-pb-wb06-exp5:0.30.0} EXPERIMENT=exp5 RUNS_DIR=$runs

plan=()
for k in $(seq 1 "$seqs"); do
  items=(c5 c10 c11 c15 c30 b15 b30)
  (( k >= 4 )) && items+=(a5 b5)
  for j in "${!items[@]}"; do
    plan+=("${items[$(( (j + k - 1) % ${#items[@]} ))]}:$k")
  done
done

todo=0
for entry in "${plan[@]}"; do
  [[ -e $runs/wb06-exp5-${entry%:*}-seq${entry#*:}/T10/checks.json ]] || todo=$(( todo + 1 ))
done
echo "forecast: $todo of ${#plan[@]} sequences to run, $(( todo * 10 )) sessions, about \$$(python3 -I -c "print(round($todo * 10 * $usd_per_session))") at \$$usd_per_session per session"
[[ -n ${FORECAST_ONLY:-} ]] && exit 0

mkdir -p "$runs"
for entry in "${plan[@]}"; do
  item=${entry%:*} k=${entry#*:}
  case ${item:0:1} in a) condition=by-hand ;; b) condition=catalog ;; c) condition=selection ;; esac
  id=wb06-exp5-$item-seq$k
  [[ -e $runs/$id/T10/checks.json ]] && { echo "$id skipped (done)"; continue; }
  [[ -e $runs/$id ]] && { echo "$id incomplete: move it aside to rerun"; continue; }
  CATALOG_SIZE=${item:1} "$bin/run-sequence.sh" "$condition" "$id" > "$runs/../batch-$id.log" 2>&1 || echo "$id runner exited $?"
  echo "$(date -u +%H:%M:%S) $id $(tail -n 1 "$runs/../batch-$id.log")"
done
echo "batch done"
