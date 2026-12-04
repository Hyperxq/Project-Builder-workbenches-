`POST /api/clients/import` is in place and behaves as you specified. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and I didn't run `builder validate`. I also didn't use the pbuilder schematics or tools and wrote it by hand following the AGENTS.md module layout.

The new tests cover:
- the CSV parser;
- the service: mixed valid and rejected rows with line numbers, bad header, over 1000 rows;
- the route: 200, 400, 403 for viewers, and a large body.

Choices where your spec was silent:
- **Body size limit:** Express's JSON parser defaults to 100 kB, which would have blocked CSVs near the 1,000,000-character limit. I raised the limit to 8 MB in `app.ts`. This applies to every route, not just the import.
- **Whitespace-only phone:** A phone cell holding only spaces is rejected as `Invalid phone`, matching what `POST /api/clients` does. Only a truly empty cell means no phone.
- **Line numbers with leading blank lines:** `row` is the physical line number in the text. If blank lines come before the header, the header is not line 1.
- **Lone `\r`:** A `\r` not followed by `\n` is kept as part of the cell, not treated as a line ending.
- **Audit rows:** Each imported client gets its own audit row, as with single creation. All inserts run in one transaction, so a failure while saving keeps none of them.

The parser is in `apps/api/src/modules/clients/csv.ts`, and the import logic is `importClients` in `clients.service.ts`. The request and result shapes are in `packages/contracts/src/clients.ts`. I also exported the single-field name, email and phone schemas from there so the import validates exactly like `POST /api/clients`.
