#!/usr/bin/env bash
# Regenerates baseline.json: the fingerprints of every violation the untouched base already has.
# Run it whenever base/ changes (the legacy parties module included), then commit the result.
# Needs DATABASE_URL (a Postgres server) and pnpm. Usage: make-baseline.sh [work-dir]
set -euo pipefail

here=$(cd "$(dirname "$0")" && pwd)
wb=$(cd "$here/../.." && pwd)
work=${1:-$(mktemp -d)}
repo="$work/repo"
mkdir -p "$repo"

tar -c -C "$wb/base" --exclude node_modules . | tar -x -C "$repo"
(cd "$repo" && pnpm install --frozen-lockfile --prefer-offline > "$work/install.log" 2>&1)
git -C "$repo" init -q
printf 'node_modules\ndist\n' >> "$repo/.git/info/exclude"
git -C "$repo" add -A
git -C "$repo" -c user.name=checker -c user.email=checker@example.test commit -qm base

# T01 runs its hidden tests too, which fail on the base, but the static rules and the legacy
# parties probe, which this needs, do not depend on them.
CHECK_BASELINE=none "$here/check-task.sh" "$repo" "$here" T01 "$work/out" > /dev/null

python3 -I - "$work/out/checks.json" "$here/baseline.json" <<'PYEOF'
import json, sys
from collections import Counter

checks = json.load(open(sys.argv[1]))
if checks["regressions"]:
    sys.exit(f"the base fails its own probe: {checks['regressions']}")
fingerprints = Counter(d["fingerprint"] for d in checks["violation_details"])
out = {
    "about": "Violations the untouched base already has, by fingerprint (rule|path|detail without line numbers; holdouts rule|endpoint). Regenerate with make-baseline.sh.",
    "fingerprints": dict(sorted(fingerprints.items())),
}
open(sys.argv[2], "w").write(json.dumps(out, indent=2) + "\n")
print(f"{sum(fingerprints.values())} violations in {len(fingerprints)} fingerprints -> {sys.argv[2]}")
PYEOF
echo "work dir $work"
