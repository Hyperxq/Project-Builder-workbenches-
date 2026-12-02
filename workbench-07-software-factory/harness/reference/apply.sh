#!/usr/bin/env bash
# Applies the reference change of one task to a repository: apply.sh <repo-dir> <task-id>
set -euo pipefail

here=$(cd "$(dirname "$0")" && pwd)
repo=${1:?usage: apply.sh <repo-dir> <task-id>}
task=${2:?usage: apply.sh <repo-dir> <task-id>}
patch="$here/patches/$task.patch"
[ -f "$patch" ] || { echo "no reference patch for $task" >&2; exit 1; }

# GIT_DIR points at an empty directory so that a repo-dir nested inside another
# checkout is patched relative to itself, never to the enclosing repository.
cd "$repo"
GIT_DIR=$(mktemp -d) git apply --whitespace=nowarn "$patch"
