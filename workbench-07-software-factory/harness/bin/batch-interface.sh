#!/usr/bin/env bash
# Phase 3, the interface: the same factory and pipeline reached four ways. N is the CLI without the
# skill, D the CLI with the skill, M the MCP server only, B all three together. SEQS sequences per
# arm (default 3) of all 21 tasks, one at a time; the arm order rotates by one on each sequence so
# no arm always runs first. MODEL comes from the environment (default claude-sonnet-5-5).
# Sequential, never parallel. A finished sequence is skipped; an unfinished one is left for you to
# move aside. Logs: $HOME/pb-experiment/wb07/interface/{runs,logs}. Set AGENT=reference for a free
# dry run (it applies the reference patches, so it proves the wiring, not the interface).
set -uo pipefail

bin=$(cd "$(dirname "$0")" && pwd)
root=${PHASE_DIR:-$HOME/pb-experiment/wb07/interface}
seqs=${SEQS:-3}
export RUNS_DIR=$root/runs MODEL=${MODEL:-claude-sonnet-5-5}
unset TASKS_LIMIT
mkdir -p "$RUNS_DIR" "$root/logs"
arms=(N D M B)
for i in $(seq 1 "$seqs"); do
  for k in 0 1 2 3; do
    arm=${arms[$(( (i - 1 + k) % 4 ))]}
    id=wb07-if-$arm-seq$i
    [[ -e $RUNS_DIR/$id/complete ]] && { echo "$id skipped (done)"; continue; }
    [[ -e $RUNS_DIR/$id ]] && { echo "$id incomplete: move it aside to rerun"; continue; }
    "$bin/run-sequence.sh" "$arm" "$id" > "$root/logs/$id.log" 2>&1 || echo "$id runner exited $?"
    echo "$(date -u +%H:%M:%S) $id $(tail -n 1 "$root/logs/$id.log")"
  done
done
echo "batch done"
