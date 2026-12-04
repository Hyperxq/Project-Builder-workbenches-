To-dos are in, for both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

**How I built it:** I generated the slice with the `resource-slice` schematic: matter as parent, `title`, `done` and an optional `assigneeId` as fields. I then edited the generated code to match your spec. The schematic gave me the migration, repository, service, routes, contracts, web page and test files, plus the changes to `app.ts`, `App.tsx`, the test helpers and the MSW handlers.

**What I changed from the generated version:**
- **List:** `matterId` is now required and must be a UUID. `done=true` or `done=false` filters the list, and any other value answers 400. Pending to-dos come first, then oldest first within each group.
- **Create:** `done` defaults to `false`. An unknown matter answers 404 `Matter not found`, and an assignee who isn't in the firm answers 404 `Assignee not found`. In both cases nothing is created.
- **Update:** `matterId` can no longer be changed. The same assignee check applies, and `assigneeId: null` unassigns.
- **Assignee check:** it reads the `memberships` table directly with a bare query, because that table has no `deleted_at` and so can't go through `scoped()`. The existing `require-access.ts` does the same.
- **Web:** the nav entry and heading read `To-dos`. There is a `Matter` select (first matter selected by default) and a `Title` field with an `Add to-do` button. Each to-do is a checkbox labelled with its title, and toggling it saves `done`. Pagination is 10 per page with the `Previous` / `Next` buttons and `Page <n> of <total>`. `Could not load to-dos.` shows on failure.

I rewrote the generated API tests to use real matters and added cases for the new rules: ordering, the `done` filter, query validation, the assignee and matter 404s, admin-only delete, and tenant isolation. The page tests cover pagination, create, toggling `done` and the error message.

The Matter select lists up to 100 matters, since that is the largest page the matters API allows. A firm with more than 100 matters won't see the rest in the select.
