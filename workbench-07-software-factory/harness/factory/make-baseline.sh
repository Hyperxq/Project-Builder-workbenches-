#!/bin/bash
# Regenerates conventions-baseline.json from the untouched base: the findings of `conventions` that
# the legacy code already has. Run it whenever base/ changes, then commit the result.
# The file ships only with the factory overlay; base/ never holds it. Needs bun.
set -euo pipefail

here=$(cd "$(dirname "$0")" && pwd)
base=$(cd "$here/../../base" && pwd)
bun "$here/schematics/conventions/baseline.ts" "$base" > "$here/conventions-baseline.json"
printf '%s fingerprints -> %s\n' "$(rg -c '^    "' "$here/conventions-baseline.json")" "$here/conventions-baseline.json"
