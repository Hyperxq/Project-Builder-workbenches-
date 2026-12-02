#!/usr/bin/env bash
# Runs SEQS sequences per arm of experiment 4, one at a time, rotating which arm goes
# first, and keeps going when one fails. Never run two at once: parallel containers
# compete for CPU, tests slow down and agents spend paid turns on timeouts.
set -uo pipefail

seqs=${SEQS:-3}
runs=${RUNS_DIR:-$HOME/pb-experiment/wb06/exp4}
bin=$(cd "$(dirname "$0")/../bin" && pwd)
export IMAGE=${IMAGE:-pb-wb06-exp4:0.29.0} EXPERIMENT=exp4 RUNS_DIR=$runs
mkdir -p "$runs"
orders=("a b c" "b c a" "c a b")
for i in $(seq 1 "$seqs"); do
  for arm in ${orders[$(( (i - 1) % 3 ))]}; do
    case $arm in a) condition=by-hand ;; b) condition=catalog ;; c) condition=selection ;; esac
    id=wb06-exp4-$arm-seq$i
    [[ -e $runs/$id/T10/checks.json ]] && { echo "$id skipped (done)"; continue; }
    [[ -e $runs/$id ]] && { echo "$id incomplete: move it aside to rerun"; continue; }
    "$bin/run-sequence.sh" "$condition" "$id" > "$runs/../batch-$id.log" 2>&1 || echo "$id runner exited $?"
    echo "$(date -u +%H:%M:%S) $id $(tail -n 1 "$runs/../batch-$id.log")"
  done
done
echo "batch done"
