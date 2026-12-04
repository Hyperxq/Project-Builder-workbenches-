#!/usr/bin/env bash
# Usage: run-case.sh <case-id> <rep> [--no-agent]
# One session of one case from cases.json, in a fresh container of the pb-wb08 image
# (builder 0.34.1). The workspace is the workbench 06 base with the pbuilder skill that
# builder init 0.34.1 writes, then the case's seed tasks (applied by the workbench 06
# reference solution and committed), its catalog and its overlay. After the session the
# gates and hidden tests run, the workspace is kept, and the checker writes verdict.json.
# --no-agent skips the session: it validates the setup and the checker without an API call.
set -euo pipefail

case_id=$1 rep=$2 agent=${3:-}
wb=$(cd "$(dirname "$0")/../.." && pwd)
wb06=$wb/../workbench-06-pattern-recognition
image=${IMAGE:-pb-wb08:0.34.1}
model=${MODEL:-claude-opus-5-5}
budget=${BUDGET_USD:-10}
logs=${RUNS_DIR:-$HOME/pb-experiment/wb08}/$case_id-$rep
name=pb-wb08-$case_id-$rep
repo=/home/agent/repo
git_as=(-c user.name=case -c user.email=case@local)

field() { python3 -I -c 'import json,sys; c=next(c for c in json.load(open(sys.argv[1])) if c["id"]==sys.argv[2]); v=c.get(sys.argv[3], ""); print(" ".join(v) if isinstance(v, list) else v)' "$wb/cases.json" "$case_id" "$1"; }
prompt=$(field prompt) catalog=$(field catalog) overlay=$(field overlay) seed=$(field seed) hidden=$(field hidden)
case $prompt in wb06:*) prompt=$wb06/harness/tasks/${prompt#wb06:} ;; *) prompt=$wb/$prompt ;; esac

[[ -e $logs ]] && { echo "$case_id-$rep already exists" >&2; exit 1; }
mkdir -p "$logs"

docker run -d --name "$name" --entrypoint sleep "$image" infinity > /dev/null
trap 'docker rm -f "$name" > /dev/null' EXIT

docker exec "$name" mkdir -p "$repo" /home/agent/harness
tar -c -C "$wb06/base" . | docker exec -i "$name" tar -x -C "$repo"
tar -c -C "$wb06/harness" checker/tests reference | docker exec -i "$name" tar -x -C /home/agent/harness
tar -c -C "$wb/harness" checker/gates.sh | docker exec -i "$name" tar -x -C /home/agent/harness
docker exec -w "$repo" "$name" sh -c 'pnpm install --frozen-lockfile > /tmp/install.log 2>&1 || { tail -20 /tmp/install.log; exit 1; }'
docker exec -w "$repo" "$name" rm -rf .claude/skills/pbuilder
tar -c -C "$wb/skill" . | docker exec -i "$name" sh -c "mkdir -p $repo/.claude/skills/pbuilder && tar -x -C $repo/.claude/skills/pbuilder"
for task in $seed; do docker exec "$name" python3 -I /home/agent/harness/reference/solve.py "$repo" "$task"; done
case $catalog in
  "") ;;
  exp4) tar -c -C "$wb06/harness/exp4/catalog" . | docker exec -i "$name" tar -x -C "$repo" ;;
  *) tar -c -C "$wb06/harness/exp4/catalog" . | docker exec -i "$name" tar -x -C "$repo"
     tar -c -C "$wb/$catalog" . | docker exec -i "$name" tar -x -C "$repo" ;;
esac
[[ -n $overlay ]] && tar -c -C "$wb/$overlay" . | docker exec -i "$name" tar -x -C "$repo"
docker exec -w "$repo" "$name" git init -q
docker exec -w "$repo" "$name" git add -A
docker exec -w "$repo" "$name" git "${git_as[@]}" commit -qm "Admin before the session"

if [[ $agent != --no-agent ]]; then
  start=$(date +%s)
  ANTHROPIC_API_KEY="$(security find-generic-password -s anthropic-api-key -w)" \
    docker exec -i -w "$repo" -e ANTHROPIC_API_KEY "$name" \
      claude -p --bare --verbose \
        --model "$model" \
        --max-budget-usd "$budget" \
        --output-format stream-json \
        --dangerously-skip-permissions \
        --append-system-prompt "$(cat "$wb/harness/context.md")" \
    < "$prompt" > "$logs/stream.jsonl" 2> "$logs/stderr.log" \
    || echo "agent exited $?" >> "$logs/stderr.log"
  echo $(( $(date +%s) - start )) > "$logs/wall_seconds"
  tail -n 1 "$logs/stream.jsonl" > "$logs/result.json"
else
  : > "$logs/stream.jsonl"
fi

docker exec -w "$repo" "$name" sh -c 'git add -A && git diff --cached HEAD; git reset -q' > "$logs/diff.patch"
docker exec "$name" bash /home/agent/harness/checker/gates.sh "$repo" /home/agent/harness/checker/tests /home/agent/out $hidden > /dev/null
docker exec "$name" cat /home/agent/out/checks.json > "$logs/checks.json"
mkdir -p "$logs/workspace"
docker exec -w "$repo" "$name" tar -c --exclude=./node_modules --exclude=./.git . | tar -x -C "$logs/workspace"
python3 -I "$wb/harness/checker/behavior.py" "$wb/cases.json" "$case_id" "$logs"
