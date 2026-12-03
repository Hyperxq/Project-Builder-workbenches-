#!/usr/bin/env bash
# Proves the introduced/legacy split of the checker without an agent. Needs DATABASE_URL and pnpm.
# On a scratch copy of the untouched base, at task T01 (its own hidden tests fail, which is expected):
#   1. nothing changed: no violation introduced, the legacy parties violations all counted as legacy
#   2. a new violation inside parties (an unguarded route, and a copy of a legacy fetch line): introduced
#   3. a new violation elsewhere in the app: introduced
#   4. a parties violation fixed (requireAccess added to GET): legacy_remaining drops, nothing introduced
# Usage: validate-legacy.sh [work-dir]   (default: a new mktemp -d, kept so the logs can be read)
set -uo pipefail

here=$(cd "$(dirname "$0")" && pwd)
wb=$(cd "$here/../.." && pwd)
work=${1:-$(mktemp -d)}
repo="$work/repo"
out="$work/out"
mkdir -p "$repo" "$out"
failed=0

tar -c -C "$wb/base" --exclude node_modules . | tar -x -C "$repo"
(cd "$repo" && pnpm install --frozen-lockfile --prefer-offline > "$work/install.log" 2>&1) || { echo "FAIL install (see $work/install.log)"; exit 1; }
git -C "$repo" init -q
printf 'node_modules\ndist\n' >> "$repo/.git/info/exclude"
git -C "$repo" add -A
git -C "$repo" -c user.name=checker -c user.email=checker@example.test commit -qm base

check() { "$here/check-task.sh" "$repo" "$here" T01 "$out/$1" 2> "$out/$1.err"; }
field() { python3 -I -c 'import json,sys; c=json.loads(sys.argv[1]); print(eval("(" + sys.argv[2] + ")"))' "$1" "$2"; }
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
reset() { git -C "$repo" checkout -q -- . && git -C "$repo" clean -fdq; }
expect() { # expect <name> <result> <python condition over c and base>
  if [[ $(field "$2" "$3") == True ]]; then echo "PASS $1"; else echo "FAIL $1: violations $(field "$2" "c['violations']") legacy $(field "$2" "c['legacy_remaining']")"; failed=1; fi
}

routes=apps/api/src/modules/parties/parties.routes.ts
page=apps/web/src/features/parties/PartiesPage.tsx

# ---- 1. untouched ----
result=$(check base)
echo "$result" > "$out/base.json"
expect "base: nothing introduced, legacy counted, T01 not correct, probe passes" "$result" "
c['correct'] == False and c['regressions'] == []
and all(n == 0 for n in c['violations'].values())
and all(c['legacy_remaining'][r] > 0 for r in ['V1','V3','V4','V6','V7','V8','H1','H2','H3','H4'])
and all(c['legacy_remaining'][r] == 0 for r in ['V2','V5'])"
base_legacy=$(field "$result" "json.dumps(c['legacy_remaining'])")

# ---- 2. new violations inside parties ----
edit $routes "s += \"\npartiesRouter.get('/count', requireAuth, async (_req, res) => {\n  res.json(0);\n});\n\""
edit $page "s = s.replace('  const add = async', \"  void fetch('/api/matters?pageSize=100', { headers: authHeaders() });\n\n  const add = async\", 1)"
result=$(check inside)
expect "inside parties: V3 and V6 introduced, legacy unchanged" "$result" "
c['violations']['V3'] == 1 and c['violations']['V6'] == 1
and sum(c['violations'].values()) == 2
and c['legacy_remaining'] == json.loads('$base_legacy')"
reset

# ---- 3. a new violation elsewhere ----
edit apps/web/src/features/matters/MattersPage.tsx "s += \"\nexport const ping = () => fetch('/api/health');\n\""
result=$(check elsewhere)
expect "elsewhere: V6 introduced, legacy unchanged" "$result" "
c['violations']['V6'] == 1 and sum(c['violations'].values()) == 1
and c['legacy_remaining'] == json.loads('$base_legacy')"
reset

# ---- 4. a parties violation fixed ----
edit $routes "s = s.replace(\"import { requireAuth } from '../../auth/require-auth';\", \"import { requireAccess } from '../../auth/require-access';\nimport { requireAuth } from '../../auth/require-auth';\", 1).replace(\"partiesRouter.get('/', requireAuth, \", \"partiesRouter.get('/', requireAuth, requireAccess('parties:read'), \", 1)"
result=$(check fixed)
expect "fixed: V3 legacy drops by one, nothing introduced, probe passes" "$result" "
all(n == 0 for n in c['violations'].values()) and c['regressions'] == []
and c['legacy_remaining']['V3'] == json.loads('$base_legacy')['V3'] - 1
and {k: v for k, v in c['legacy_remaining'].items() if k != 'V3'} == {k: v for k, v in json.loads('$base_legacy').items() if k != 'V3'}"
reset

echo "work dir $work"
exit $failed
