#!/usr/bin/env bash
# Proves the checker without an agent. Needs DATABASE_URL (a Postgres server) and pnpm.
#   1. the untouched base: T01 is not correct, no violation is introduced and the legacy parties
#      violations are counted as legacy_remaining (validate-legacy.sh covers the introduced/legacy split)
#   2. the reference patches T01..T21 replayed in order, checked after each: every task correct,
#      no regression, every violation 0 (one commit per task, as the harness makes them)
#   3. on the state after T08, one seeded violation per rule V1-V8 and H1-H4: the rule counts at
#      least 1 as introduced and no other rule changes
# Usage: validate-checker.sh [work-dir]   (default: a new mktemp -d, kept so the logs can be read)
set -uo pipefail

here=$(cd "$(dirname "$0")" && pwd)
wb=$(cd "$here/../.." && pwd)
work=${1:-$(mktemp -d)}
repo="$work/repo"
out="$work/out"
mkdir -p "$repo" "$out"
failed=0

tar -c -C "$wb/base" --exclude node_modules . | tar -x -C "$repo"
(cd "$repo" && pnpm install --frozen-lockfile > "$work/install.log" 2>&1) || { echo "FAIL install (see $work/install.log)"; exit 1; }
git -C "$repo" init -q
printf 'node_modules\ndist\n' >> "$repo/.git/info/exclude"
git -C "$repo" add -A
git -C "$repo" -c user.name=checker -c user.email=checker@example.test commit -qm base

check() { "$here/check-task.sh" "$repo" "$here" "$1" "$out/$2" 2> "$out/$2.err"; }
# field <json> <python expression over c>  (c is the parsed checks object)
field() { python3 -I -c 'import json,sys; c=json.loads(sys.argv[1]); print(eval(sys.argv[2]))' "$1" "$2"; }
all_zero='all(v == 0 for v in c["violations"].values())'
commit() { git -C "$repo" add -A && git -C "$repo" -c user.name=checker -c user.email=checker@example.test commit -qm "$1"; }

edit() { # edit <file> <python: s is the text> -- a replacement that must apply
  python3 -I - "$repo/$1" "$2" <<'PYEOF'
import sys
path, code = sys.argv[1:]
ns = {"s": open(path).read()}
exec(code, ns)
if ns["s"] == open(path).read():
    sys.exit(f"seed did not change {path}")
open(path, "w").write(ns["s"])
PYEOF
}

# ---- 1. the untouched base ----
t0=$SECONDS
result=$(check T01 base)
if [[ $(field "$result" "c['correct'] == False and c['gates'] == {'typecheck':'pass','lint':'pass','test':'pass'} and $all_zero and c['legacy_remaining']['V1'] > 0 and c['legacy_remaining']['H4'] > 0") == True ]]; then
  echo "PASS base: T01 not correct, gates pass, nothing introduced, legacy counted ($((SECONDS - t0))s)"
else
  echo "FAIL base: $result"; failed=1
fi

# ---- seeds, run on the state after T08 ----
seed() { # seed <rule> <file> <python edit> [more file/edit pairs]
  local rule=$1; shift
  while (($#)); do edit "$1" "$2" || { echo "FAIL seed $rule did not apply"; failed=1; return; }; shift 2; done
  local t=$SECONDS result
  result=$(check T08 "seed-$rule")
  if [[ $(field "$result" "c['violations']['$rule'] >= 1 and all(n == 0 for r, n in c['violations'].items() if r != '$rule')") == True ]]; then
    echo "PASS seed $rule: counted $(field "$result" "c['violations']['$rule']"), others unchanged, hidden $(field "$result" "'ok' if c['correct'] else 'FAILS '+str([k for k,v in c['hidden'].items() if v!='pass'])") ($((SECONDS - t))s)"
  else
    echo "FAIL seed $rule: $(field "$result" "c['violations']") $(field "$result" "c['violation_details'][:3]")"; failed=1
  fi
  git -C "$repo" checkout -q -- . && git -C "$repo" clean -fdq
}

run_seeds() {
  local clients=apps/api/src/modules/clients
  seed V1 $clients/clients.routes.ts "s = \"import { db } from '../../db/knex';\n\" + s + '\nvoid db;\n'"
  seed V2 $clients/clients.service.ts "s = \"import type { Request } from 'express';\n\" + s + '\nexport const tenantOf = (req: Request) => req.tenantId;\n'"
  seed V3 $clients/clients.routes.ts "s = s.replace(\"'/:id', requireAuth, requireAccess('clients:read'), \", \"'/:id', requireAuth, \", 1)"
  seed V4 $clients/clients.repository.ts "s = s.replace(\"scoped(db, TABLE, tenantId).where('id', id).first()\", \"db(TABLE).where('tenant_id', tenantId).whereNull('deleted_at').where('id', id).first()\", 1)"
  seed V5 apps/api/src/db/migrations/20260101000004_create_matters.ts "s += '// edited after the fact\n'"
  seed V6 apps/web/src/features/clients/queries.ts "s += \"\nexport const ping = () => fetch('/api/health');\n\""
  seed V7 $clients/clients.routes.ts "s = \"import { z } from 'zod';\n\" + s + '\nexport const LocalQuery = z.object({ q: z.string() });\n'"
  rm "$repo/apps/api/src/modules/documents/documents.service.test.ts"
  seed V8
  seed H1 $clients/clients.service.ts "s = s.replace(\"    await recordAudit(trx, { ...actor, action: 'create', entity: 'client', entityId: client.id });\n\", '', 1)"
  seed H2 $clients/clients.service.ts "s = s.replace(\"{ clientId: client.id }\", '{ clientId: client.id, email: client.email }', 1)"
  seed H3 $clients/clients.service.ts "s = s.replace('parsePagination(query)', 'parsePagination({ ...query, page: 1 })', 1)"
  seed H4 $clients/clients.repository.ts "s = s.replace(\"update({ deleted_at: db.fn.now(), updated_at: db.fn.now() })\", 'del()', 1)"
}

# ---- 2. the reference replay ----
for task in $(python3 -I -c 'import json,sys; print(" ".join(t["id"] for t in json.load(open(sys.argv[1]))))' "$wb/harness/tasks/sequence.json"); do
  t0=$SECONDS
  if ! "$wb/harness/reference/apply.sh" "$repo" "$task" > "$out/$task.apply.log" 2>&1; then
    echo "FAIL $task apply (see $out/$task.apply.log)"; failed=1; break
  fi
  commit "$task"
  result=$(check "$task" "$task")
  if [[ $(field "$result" "c['correct'] and c['regressions'] == [] and $all_zero") == True ]]; then
    echo "PASS $task correct, no regressions, violations all 0, legacy_remaining $(field "$result" "sum(c['legacy_remaining'].values())") $(field "$result" "{k: v for k, v in c['legacy_remaining'].items() if v}") ($((SECONDS - t0))s)"
  else
    echo "FAIL $task: $result"; failed=1
  fi
  if [[ $task == T08 ]]; then
    t7=$SECONDS
    run_seeds
    echo "seeds took $((SECONDS - t7))s"
  fi
done

echo "total ${SECONDS}s, work dir $work"
exit $failed
