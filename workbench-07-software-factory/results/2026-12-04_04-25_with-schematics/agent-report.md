`POST /api/clients/import` is in place and follows your spec. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

The route is in `clients.routes.ts` and uses the same `clients:create` permission as creating a client. The import logic is in `clients.service.ts`, and the CSV parser is in `modules/clients/csv.ts`. The two new request and response schemas are in `packages/contracts/src/clients.ts`. The whole import runs in one transaction, and each created client gets an audit row, as with `POST /api/clients`.

I added tests for the parser, the service and the route. They cover rejection reasons, row line numbers across multi-line cells, header errors, the 1000-row limit, rollback and the viewer 403.

A few things you might not expect:
- **Body size limit:** I raised the app-wide `express.json` limit from the default 100kb to 10mb. Without that, a CSV near the 1,000,000-character limit would be refused before reaching the new route. The raised limit applies to every route.
- **Whitespace in cells:** Rows go through the same field checks as `POST /api/clients`. That means name and phone are trimmed, but email is not trimmed. An email cell written as ` a@example.com` is rejected as `Invalid email`.
- **Blank lines:** Only an empty line counts as blank. A line containing only spaces is treated as a row, so it is rejected as `Wrong number of columns`.
- **Phone cells:** Only a completely empty phone cell means no phone. A cell of just spaces is `Invalid phone`, as it would be through `POST /api/clients`.
- **Row limit:** The 1000-row limit counts every non-blank data row, including rows that would be rejected.
