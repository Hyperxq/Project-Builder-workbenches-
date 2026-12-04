#!/usr/bin/env bash
# Usage: run-sequence.sh A|D|N|M|B <sequence-id>
# One sequence: a fresh container with the base, then one headless session per task in
# harness/tasks/sequence.json order. No session sees another's conversation; each finds the
# repository as the last one left it, committed.
#   arm A  AGENTS.md and the canon only; the builder binary is removed
#   arm D  the factory (harness/factory: generator, evaluation, pbuilder skill) is registered,
#          and after each session the pipeline runs `builder validate`; error findings go back
#          to the agent in a repair session, at most MAX_REPAIRS times. When the last repair
#          still leaves validate at exit 6, the task is escalated: <task>/escalated is written
#          (a factory would hand it to a human) and the sequence goes on
#   arm N  the factory and pipeline of D without the pbuilder skill: the agent has the builder CLI only
#   arm M  the factory and pipeline of D without the skill, reached only through the pbuilder MCP
#          server (`builder mcp`); the binary leaves PATH and shell calls to it are denied
#   arm B  arm D plus the pbuilder MCP server: CLI, skill and MCP together
# After the last attempt the checker scores the task, and the diff is kept and committed.
#
#   MODEL        claude-opus-5-5     BUDGET_USD  10 per session     IMAGE  pb-wb07:0.36.0
#   RUNS_DIR     $HOME/pb-experiment/wb07/adhoc     TASKS_LIMIT  run only the first N tasks
#   MAX_REPAIRS  2                   AGENT=reference  apply harness/reference patches instead
#                                    of calling claude (no API key, no cost)
set -euo pipefail

arm=${1:?usage: run-sequence.sh A|D|N|M|B <sequence-id>}
seq_id=${2:?usage: run-sequence.sh A|D|N|M|B <sequence-id>}
[[ $arm =~ ^[ADNMB]$ ]] || { echo "arm must be A, D, N, M or B" >&2; exit 1; }
wb=$(cd "$(dirname "$0")/../.." && pwd)
image=${IMAGE:-pb-wb07:0.36.0}
model=${MODEL:-claude-opus-5-5}
budget=${BUDGET_USD:-10}
agent=${AGENT:-claude}
max_repairs=${MAX_REPAIRS:-2}
limit=${TASKS_LIMIT:-0}
logs=${RUNS_DIR:-$HOME/pb-experiment/wb07/adhoc}/$seq_id
name=pb-wb07-$seq_id
repo=/home/agent/repo
home=/home/agent
context=$wb/harness/context/$arm.md
git_as=(-c user.name=sequence -c user.email=sequence@local)

[[ -e $logs ]] && { echo "sequence $seq_id already exists" >&2; exit 1; }
mkdir -p "$logs"

dx() { docker exec -w "$repo" "$name" "$@"; }

docker run -d --name "$name" --entrypoint sleep "$image" infinity > /dev/null
trap 'docker rm -f "$name" > /dev/null' EXIT

docker exec "$name" mkdir -p "$repo" $home/out
tar -c -C "$wb/base" --exclude node_modules . | docker exec -i "$name" tar -x -C "$repo"
# Merged over the image's /home/agent/harness/checker, which already holds the checker's node_modules.
tar -c -C "$wb/harness" --exclude node_modules checker tasks reference | docker exec -i "$name" tar -x -C $home/harness
docker exec "$name" pg_ctl -D '/home/agent/pgdata' -o '-k /tmp' -l /tmp/postgres.log -w start > /dev/null
dx sh -c 'pnpm install --frozen-lockfile --prefer-offline > /tmp/install.log 2>&1 || { tail -20 /tmp/install.log; exit 1; }'
builder_version=$(docker exec "$name" builder --version)
builder=$(docker exec "$name" sh -c 'command -v builder')
agent_flags=()
case $arm in
  A) docker exec -u root "$name" sh -c 'f=$(command -v builder) && mv "$f" "$f.disabled"' ;;
  D | B) tar -c -C "$wb/harness/factory" --exclude='*.sh' --exclude node_modules . | docker exec -i "$name" tar -x -C "$repo" ;;
  N | M) tar -c -C "$wb/harness/factory" --exclude='*.sh' --exclude node_modules --exclude .claude . | docker exec -i "$name" tar -x -C "$repo" ;;
esac
if [[ $arm == M ]]; then
  docker exec -u root "$name" sh -c "mkdir -p /opt/pbuilder && mv '$builder' /opt/pbuilder/builder"
  builder=/opt/pbuilder/builder
  agent_flags+=(--disallowedTools "Bash(builder:*)" "Bash($builder:*)")
fi
if [[ $arm == M || $arm == B ]]; then
  agent_flags+=(--strict-mcp-config --mcp-config "{\"mcpServers\":{\"pbuilder\":{\"command\":\"$builder\",\"args\":[\"mcp\"]}}}")
fi
dx git init -q
dx sh -c 'printf "node_modules\ndist\n" >> .git/info/exclude'
dx git add -A
dx git "${git_as[@]}" commit -qm "Initial case management app"

python3 -I -c 'import json,sys; print(json.dumps({"arm":sys.argv[1],"model":sys.argv[2],"agent":sys.argv[3],"sequence":sys.argv[4],"tasks_limit":int(sys.argv[5]),"builder":sys.argv[6]}))' \
  "$arm" "$model" "$agent" "$seq_id" "$limit" "$builder_version" > "$logs/meta.json"

# session <attempt-dir> <prompt-file>: one headless session, or the reference patch.
session() {
  local dir=$1 prompt=$2 task=$3 start
  mkdir -p "$dir"
  start=$(date +%s)
  if [[ $agent == reference ]]; then
    docker exec "$name" bash $home/harness/reference/apply.sh "$repo" "$task" > /dev/null 2> "$dir/stderr.log" \
      || echo "reference exited $?" >> "$dir/stderr.log"
    printf '{"type":"result","subtype":"reference","total_cost_usd":0,"num_turns":0,"usage":{}}\n' > "$dir/stream.jsonl"
  else
    ANTHROPIC_API_KEY="$(security find-generic-password -s anthropic-api-key -w)" \
      docker exec -i -w "$repo" -e ANTHROPIC_API_KEY "$name" \
        claude -p --bare --verbose \
          --model "$model" \
          --max-budget-usd "$budget" \
          --output-format stream-json \
          --dangerously-skip-permissions \
          --append-system-prompt "$(cat "$context")" \
          ${agent_flags[@]+"${agent_flags[@]}"} \
      < "$prompt" > "$dir/stream.jsonl" 2> "$dir/stderr.log" \
      || echo "agent exited $?" >> "$dir/stderr.log"
  fi
  echo $(( $(date +%s) - start )) > "$dir/wall_seconds"
  tail -n 1 "$dir/stream.jsonl" > "$dir/result.json"
}

# validate <attempt-dir>: the gate. Exit 6 means error findings; the exit code and JSON are kept.
validate() {
  local code=0
  dx "$builder" --output=json validate > "$1/validate.json" 2> "$1/validate.err" || code=$?
  echo "$code" > "$1/validate.exit"
  echo "$code"
}

# repair_prompt <validate.json> <out>: the error findings, as rule, path and message.
repair_prompt() {
  python3 -I - "$1" "$2" <<'PYEOF'
import json, sys
findings = json.load(open(sys.argv[1])).get("result", {}).get("findings", [])
lines = [
    "`builder validate` found these errors in the repository after your last session:",
    "",
    *(f"- {f.get('rule')} {f.get('path') or '-'}: {f.get('message')}" for f in findings if f.get("severity", "error") == "error"),
    "",
    "Fix them without changing what the feature does, and keep `pnpm typecheck`, `pnpm lint` and `pnpm test` passing.",
]
open(sys.argv[2], "w").write("\n".join(lines) + "\n")
PYEOF
}

n=0
for row in $(python3 -I -c 'import json,sys; print(" ".join(t["id"] + ":" + t["prompt"] for t in json.load(open(sys.argv[1]))))' "$wb/harness/tasks/sequence.json"); do
  task=${row%%:*} prompt=${row#*:}
  n=$((n + 1))
  (( limit > 0 && n > limit )) && break
  dir=$logs/$task
  mkdir -p "$dir"
  echo "$(date -u +%H:%M:%S) $seq_id $task start"
  # Diffs are taken against this commit, so a session that commits anyway is still captured.
  prev=$(dx git rev-parse HEAD)

  attempt=1
  code=0
  session "$dir/attempt-1" "$wb/harness/tasks/$prompt" "$task"
  if [[ $arm != A ]]; then
    while :; do
      code=$(validate "$dir/attempt-$attempt")
      echo "$(date -u +%H:%M:%S) $task attempt $attempt validate exit $code"
      [[ $code == 6 ]] || break
      (( attempt > max_repairs )) && break
      mkdir -p "$dir/attempt-$((attempt + 1))"
      repair_prompt "$dir/attempt-$attempt/validate.json" "$dir/attempt-$((attempt + 1))/prompt.md"
      attempt=$((attempt + 1))
      session "$dir/attempt-$attempt" "$dir/attempt-$attempt/prompt.md" "$task"
    done
  fi
  echo "$attempt" > "$dir/attempts"
  if [[ $arm != A && $code == 6 ]]; then
    touch "$dir/escalated"
    echo "$(date -u +%H:%M:%S) $task escalated after $((attempt - 1)) repair(s)"
  fi

  dx git add -A
  dx git diff --cached --stat "$prev" > "$dir/diffstat.txt"
  dx git diff --cached "$prev" > "$dir/diff.patch"
  dx git reset -q

  docker exec "$name" bash $home/harness/checker/check-task.sh "$repo" $home/harness/checker "$task" "$home/out/$task" \
    | tee "$dir/check-summary.json"
  docker exec "$name" tar -c -C "$home/out/$task" . | tar -x -C "$dir"

  dx git add -A
  dx git "${git_as[@]}" commit -qm "$(head -n 1 "$wb/harness/tasks/$prompt" | tr -d '*')" --allow-empty
done
touch "$logs/complete"
echo "$(date -u +%H:%M:%S) $seq_id done"
