#!/usr/bin/env bash
# Experiment 4 arm C again on CLI 0.34.1 with the skill builder init 0.34.1 writes
# (architecture#196, axis C). Same catalog, context, tasks and checker as experiment 4;
# only the builder binary and the skill differ. Sequences run one at a time.
set -uo pipefail

seqs=${SEQS:-3}
wb=$(cd "$(dirname "$0")/../.." && pwd)
runs=${RUNS_DIR:-$HOME/pb-experiment/wb06/exp4-axis-c}
export IMAGE=${IMAGE:-pb-wb08:0.34.1} RUNS_DIR=$runs SKILL_DIR=${SKILL_DIR:-$wb/../workbench-08-guidance-behavior/skill}
mkdir -p "$runs"
for i in $(seq 1 "$seqs"); do
  id=wb06-exp4-c-0.34.1-seq$i
  [[ -e $runs/$id/T10/checks.json ]] && { echo "$id skipped (done)"; continue; }
  [[ -e $runs/$id ]] && { echo "$id incomplete: move it aside to rerun"; continue; }
  caffeinate -i "$wb/harness/bin/run-sequence.sh" selection "$id" > "$runs/../batch-$id.log" 2>&1 || echo "$id runner exited $?"
  echo "$(date -u +%H:%M:%S) $id $(tail -n 1 "$runs/../batch-$id.log")"
done
echo "batch done"
