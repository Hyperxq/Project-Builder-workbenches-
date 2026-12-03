`POST /api/clients/import` is in place and follows your spec. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. I didn't use a Project Builder schematic; I wrote it by hand, following the Matters/Clients module pattern in AGENTS.md.

All valid rows are saved in one transaction, with one audit entry per client. If anything fails while saving, nothing from the import is kept.

- **Parsing:** the CSV parser is a new file, `modules/clients/csv.ts`.
- **Validation:** each row is checked with the same rules as `POST /api/clients`, in the order name, email, phone.
- **Request body size:** I raised the express JSON body limit in `app.ts` from the 100kb default to 5mb, because a 1,000,000-character CSV wouldn't fit otherwise. This applies to every route, not just the import.

I added route tests and one service test:
- Viewers get 403.
- A messy CSV covering the byte order mark, a reordered header, quoted cells, a line break inside quotes, a blank line and each rejection reason, with the row numbers checked.
- A bad header, more than 1000 rows and an empty `csv`, all answering 400 with nothing created.
- A service test that forces the audit insert to fail and checks no clients are kept.

Two things the spec leaves open, and how I handled them:
- **Blank lines:** a line that is only spaces is not treated as blank. It is rejected as `Wrong number of columns` when the header has more than one column.
- **Lone `\r`:** a `\r` not followed by `\n` is kept as part of the cell, not treated as a line ending.

I didn't add a repository test, since I made no repository changes.
