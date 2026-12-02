#!/usr/bin/env bash
# Phase 2, A against D: SEQS sequences per arm (default 3) of all 18 tasks, one at a time, with
# the arm order alternating (A first on odd sequences, D first on even ones). MODEL comes from
# the environment (default claude-opus-5-5). Sequential, never parallel. A finished sequence is
# skipped; an unfinished one is left for you to move aside.
# Logs: $HOME/pb-experiment/wb07/ad/{runs,logs}. Set AGENT=reference for a free dry run.
set -uo pipefail

bin=$(cd "$(dirname "$0")" && pwd)
root=${PHASE_DIR:-$HOME/pb-experiment/wb07/ad}
seqs=${SEQS:-3}
export RUNS_DIR=$root/runs MODEL=${MODEL:-claude-opus-5-5}
unset TASKS_LIMIT
mkdir -p "$RUNS_DIR" "$root/logs"
for i in $(seq 1 "$seqs"); do
  if (( i % 2 == 1 )); then order="A D"; else order="D A"; fi
  for arm in $order; do
    id=wb07-ad-$arm-seq$i
    [[ -e $RUNS_DIR/$id/complete ]] && { echo "$id skipped (done)"; continue; }
    [[ -e $RUNS_DIR/$id ]] && { echo "$id incomplete: move it aside to rerun"; continue; }
    "$bin/run-sequence.sh" "$arm" "$id" > "$root/logs/$id.log" 2>&1 || echo "$id runner exited $?"
    echo "$(date -u +%H:%M:%S) $id $(tail -n 1 "$root/logs/$id.log")"
  done
done
echo "batch done"
