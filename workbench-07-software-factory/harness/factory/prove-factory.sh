#!/bin/bash
# End-to-end proof of the factory collection, with no agent: overlay it on the base,
# generate resources, run the gates, and check the evaluation on seeded violations.
#
#   BUILDER       builder CLI v0.29.0 or later (default: builder on PATH)
#   DATABASE_URL  a Postgres server the API tests may create databases on
#   KEEP          set to keep the scratch directory (it is always kept; this only silences the reminder)
set -euo pipefail

here=$(cd "$(dirname "$0")" && pwd)
base=$(cd "$here/../../base" && pwd)
builder=${BUILDER:-builder}
export DATABASE_URL=${DATABASE_URL:-postgres://postgres:pg@localhost:55433/postgres}
scratch=$(mktemp -d)

# The CLI must not pick up another project through shell variables.
bld() { env -u BUILDER_SDK_ROOT -u BUILDER_MANIFEST "$builder" "$@"; }
step() { printf '\n== %s\n' "$*"; }
fail() { printf 'FAIL: %s\n' "$*" >&2; exit 1; }

# Runs `builder validate` in $1: the exit code goes to $code, the findings to $found as "<rule> <path>" lines.
validate() {
  local out
  set +e
  out=$(cd "$1" && bld --output=json validate 2>/dev/null)
  code=$?
  set -e
  found=$(printf '%s' "$out" | node -e '
    let s = ""; process.stdin.on("data", (d) => (s += d)).on("end", () => {
      const findings = JSON.parse(s).result?.findings ?? [];
      for (const f of findings) console.log(f.rule, f.path ?? "-");
    })')
}

fresh() {
  rm -rf "$1" && cp -R "$base" "$1"
  tar -C "$here" --exclude='*.sh' --exclude=node_modules -cf - . | tar -C "$1" -xf -
  (cd "$1" && git init -q && git add -A && git -c user.email=proof@local -c user.name=proof commit -qm base)
}

echo "scratch: $scratch"

step "1. factory tests"
fresh "$scratch/clean"
(cd "$scratch/clean" && bun test schematics)

step "2. validate on the untouched base: no findings, exit 0"
validate "$scratch/clean"
[ "$code" -eq 0 ] || fail "exit $code on the untouched base"
[ -z "$found" ] || fail "findings on the untouched base: $found"

step "3. generate client, deadline, time entry and invoice"
fresh "$scratch/gen"
cd "$scratch/gen"
bld execute default:resource-slice --name=client --plural=clients --fields="name:string,email:string,phone:string?"
bld execute default:resource-slice --name=deadline --plural=deadlines --parent=matter --fields="title:string,dueDate:date,priority:integer?"
bld execute default:resource-slice --name=timeEntry --plural=timeEntries --parent=matter --fields="description:text,minutes:integer,workedOn:date"
bld execute default:resource-slice --name=invoice --plural=invoices --fields="clientId:uuid,amountCents:integer,issuedOn:date,status:string"

step "4. typecheck, lint, test"
pnpm typecheck
pnpm lint
pnpm test

step "5. validate on the generated code: no findings, exit 0"
validate "$scratch/gen"
[ "$code" -eq 0 ] || fail "exit $code on generated code"
[ -z "$found" ] || fail "findings on generated code: $found"
git add -A && git -c user.email=proof@local -c user.name=proof commit -qm generated

step "6. one seeded violation per rule: validate reports it and exits 6"
for rule in V1 V2 V3 V4 V5 V6 V7 V8; do
  rm -rf "$scratch/$rule" && cp -R "$scratch/gen" "$scratch/$rule"
  "$here/seed-violations.sh" "$scratch/$rule" "$rule"
  validate "$scratch/$rule"
  [ "$code" -eq 6 ] || fail "$rule: exit $code, expected 6"
  printf '%s\n' "$found" | rg -q "^$rule " || fail "$rule not reported, got: $found"
  printf '%s caught (%s finding(s))\n' "$rule" "$(printf '%s\n' "$found" | wc -l | tr -d ' ')"
done

step "7. the generator is selectable"
(cd "$scratch/clean" && bld --output=json selection shortlist --job "add a resource") | rg -q '"name":"default:resource-slice"' || fail "shortlist does not list default:resource-slice"
(cd "$scratch/clean" && bld --output=json selection shortlist --job "add a resource") | rg -q -i 'unselectable' && fail "unselectable warning"

printf '\nPASS (scratch kept at %s)\n' "$scratch"
