Deadlines are added to the API and the web app, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. `builder validate` reports no findings.

I started from the `default:resource-slice` schematic with `matter` as the parent, then changed its output where it differed from your spec:

- **Required matter:** `matterId` is required on the list, and a non-UUID value or a missing one answers 400.
- **Matter check on create:** create returns 404 `Matter not found` when the matter isn't in the same firm.
- **Matter can't change:** `matterId` is not accepted on update.
- **Ordering:** the list is sorted by `dueDate`, then creation time, then id.
- **Foreign key:** I added a foreign key from `deadlines.matter_id` to `matters.id` in the migration. The migration is new, so it doesn't touch an existing one.
- **Web page:** it has a `Matter` select, a `Title` field, a `Due date` date field and an `Add deadline` button. Items show as `<title> - due 3/7/2026`, with `Previous`/`Next` and `Page n of m`. The list shows `Could not load deadlines.` on failure.
- **Tests:** I rewrote the generated repository, service, route and page tests to cover ordering, roles, validation, 404 messages and firm isolation.

The generated `GET /api/deadlines/:id` endpoint is still there, though you didn't ask for it. I left it in because the "unknown deadline" 404 is easy to test through it.
