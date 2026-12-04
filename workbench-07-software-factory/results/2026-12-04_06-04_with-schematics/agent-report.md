To-dos are in, across the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `default:resource-slice` generator with matter as the parent, then edited its output by hand to fit your rules. The edits:

- **List:** `matterId` is required, `done=true|false` filters, and pending to-dos come first, oldest first within each group.
- **Create and update:** a to-do's `done` defaults to `false`, and `matterId` can't be patched. An unknown matter answers `Matter not found`. An assignee who isn't a member of the firm answers `Assignee not found` on both create and update, and nothing is created.
- **Web page:** the nav entry reads `To-dos`, and the page follows your spec. I replaced the generated page, API functions, hooks and MSW handlers to get there.
- **Tests:** I rewrote the repository, service, route and page tests to cover this behaviour.

- **Extra endpoint:** I kept the generated `GET /api/todos/:id`, which you didn't ask for.
- **Assignee check:** it looks up the firm's `memberships` table directly with `db('memberships')`, because that table has no `deleted_at` for `scoped()` to filter on. `require-access.ts` already queries it the same way.
