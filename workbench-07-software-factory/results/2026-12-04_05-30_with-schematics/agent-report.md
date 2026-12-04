`POST /api/clients/import` is in place and follows your spec. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **Parsing:** the CSV parser is in a new file, `clients.csv.ts`. It handles quoted cells, `""` escapes, line breaks inside quotes, a leading byte order mark and blank lines. A lone `\r` that isn't followed by `\n` is treated as ordinary text, not a line end.
- **Validation:** each row is checked with the same field rules as `POST /api/clients`. Invalid rows go into `rejected`.
- **Saving:** valid rows are saved in one transaction, each with its audit entry. If saving fails, none are kept.
- **Contracts:** the request and response shapes are in `packages/contracts/src/clients.ts`.
- **Permission:** the route uses `clients:create`, so viewers get 403.
- **Tests:** the route tests cover:
  - the 403 for viewers
  - an empty `csv`
  - a mixed file with quotes, a byte order mark and every rejection reason
  - the missing-header 400
  - the 1000-row limit (1001 rows give 400 and create nothing; 1000 rows are accepted)

  A service test checks that nothing is kept when saving fails.

- **JSON body limit:** I raised the app-wide JSON body limit in `app.ts` from Express's 100 KB default to 10 MB. Without it, a CSV near the 1,000,000-character maximum would be refused before reaching the route. The limit now applies to every endpoint, not only this one.
- **Whitespace-only phone:** a phone cell that is only spaces is rejected as `Invalid phone`, because `POST /api/clients` treats it the same way. Only a completely empty cell means no phone.
- **Row count:** the 1000-row limit counts every non-blank data row, including rows that would be rejected.
