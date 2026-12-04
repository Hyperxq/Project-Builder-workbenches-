To-dos are added to matters, in the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the base with the `default:resource-slice` schematic, then adapted it to your spec:

- **List:** `GET /api/todos` requires a UUID `matterId` and accepts `done=true|false`. It orders the pending to-dos first, then oldest first.
- **Create:** a `matterId` from another firm answers 404 `Matter not found`. An `assigneeId` who isn't a member of the firm answers 404 `Assignee not found`, and nothing is created. `done` defaults to `false`.
- **Update and delete:** `PATCH` takes any of `title`, `done` and `assigneeId`, with `null` to unassign. It rejects `matterId`, so the matter can't change. A second delete answers 404 `Todo not found`.
- **Web:** the nav entry and heading read `To-dos`. The `Matter` select lists up to 100 matters, so a firm with more would not see the rest.

An assignee counts as belonging to the firm if they have a membership in it. The check queries `memberships` through the new todos repository.

I added API tests at the repository, service and route level, plus web page tests (list and pagination, add and toggle, error message). The MSW handlers in `mocks/handlers.ts` now filter by matter and handle `PATCH`.

I didn't add a foreign key from `todos.matter_id` to `matters`; the service checks the matter exists, as the other modules do.
