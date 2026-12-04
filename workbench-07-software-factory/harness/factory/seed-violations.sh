#!/bin/bash
# Seeds one violation of a visible rule into a workspace that holds the generated
# clients and deadlines resources. Usage: seed-violations.sh <workspace> <V1..V8|P1|P6|all>
# P1 and P6 add a new violation inside the legacy parties module (a new SQL call in its routes; a
# copy of one of its legacy fetch lines). They are not part of `all`: the conventions evaluation
# must report them although the module's existing violations are in the baseline.
set -euo pipefail
ws=${1:?workspace}
which=${2:-all}
cd "$ws"
api=apps/api/src

seed() {
  case "$1" in
    V1)
      printf "\nimport { db } from '../../db/knex';\nexport const raw = () => db('clients');\n" >>$api/modules/clients/clients.routes.ts ;;
    V2)
      printf "\nimport type { Request } from 'express';\nexport const tenantOf = (req: Request) => req.tenantId;\n" >>$api/modules/clients/clients.service.ts ;;
    V3)
      printf "\ndeadlinesRouter.get('/open', async (_req, res) => {\n  res.json([]);\n});\n" >>$api/modules/deadlines/deadlines.routes.ts ;;
    V4)
      printf "\nexport const everything = (db: Executor, tenantId: string) =>\n  db('clients').where({ tenant_id: tenantId });\n" >>$api/modules/clients/clients.repository.ts ;;
    V5)
      sd 'export async function down' "// edited after the fact\nexport async function down" $api/db/migrations/20260101000004_create_matters.ts ;;
    V6)
      printf "\nexport const loadAll = () => fetch('/api/clients');\n" >>apps/web/src/features/clients/ClientsPage.tsx ;;
    V7)
      printf "\nimport { z } from 'zod';\nexport const LocalInput = z.object({ title: z.string() });\n" >>$api/modules/deadlines/deadlines.service.ts ;;
    V8)
      rm $api/modules/clients/clients.service.test.ts ;;
    P1)
      printf "\nexport const everyParty = () => db('parties');\n" >>$api/modules/parties/parties.routes.ts ;;
    P6)
      sd '  const add = async' "  fetch('/api/matters?pageSize=100', { headers: authHeaders() })\n\n  const add = async" apps/web/src/features/parties/PartiesPage.tsx ;;
    *) echo "unknown rule $1" >&2; exit 2 ;;
  esac
}

if [ "$which" = all ]; then
  for rule in V1 V2 V3 V4 V5 V6 V7 V8; do seed "$rule"; done
else
  seed "$which"
fi
