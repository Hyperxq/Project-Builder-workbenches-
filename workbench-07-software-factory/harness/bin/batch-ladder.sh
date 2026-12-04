#!/usr/bin/env bash
# Phase 1, the model ladder: arm D, the first TASKS_LIMIT tasks (default 8), one sequence per
# model, cheapest first. Sequential, never parallel: parallel containers compete for CPU, tests
# slow down and agents spend paid turns on timeouts. A finished sequence is skipped; an
# unfinished one is left for you to move aside, so its partial results are never overwritten.
# Logs: $HOME/pb-experiment/wb07/ladder/{runs,logs}. Set AGENT=reference for a free dry run.
set -uo pipefail

bin=$(cd "$(dirname "$0")" && pwd)
root=${PHASE_DIR:-$HOME/pb-experiment/wb07/ladder}
models=${MODELS:-"claude-haiku-5-5 claude-sonnet-5-5 claude-opus-5-5"}
export RUNS_DIR=$root/runs TASKS_LIMIT=${TASKS_LIMIT:-8}
mkdir -p "$RUNS_DIR" "$root/logs"
for model in $models; do
  id=wb07-ladder-$model
  [[ -e $RUNS_DIR/$id/complete ]] && { echo "$id skipped (done)"; continue; }
  [[ -e $RUNS_DIR/$id ]] && { echo "$id incomplete: move it aside to rerun"; continue; }
  MODEL=$model "$bin/run-sequence.sh" D "$id" > "$root/logs/$id.log" 2>&1 || echo "$id runner exited $?"
  echo "$(date -u +%H:%M:%S) $id $(tail -n 1 "$root/logs/$id.log")"
done
echo "batch done"
