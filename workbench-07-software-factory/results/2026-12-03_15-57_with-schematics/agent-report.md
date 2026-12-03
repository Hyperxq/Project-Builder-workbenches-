To-dos are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic with `matter` as the parent. The scaffold didn't match your spec, so I changed these parts:
- **Contract and `done`:** `done` is now a plain boolean that is `false` when not given, in the migration as well. `matterId` is required on the list and cannot be changed by `PATCH`. The `done` filter accepts only `true` or `false`.
- **Order:** the list puts pending to-dos first, then oldest first.
- **Errors:** creating a to-do checks that the matter and the assignee belong to the same firm. The errors are 404 `Matter not found` and 404 `Assignee not found`. Nothing is created when either check fails. `PATCH` applies the same assignee rule.
- **Web page:** the heading is `To-dos`, with a `Matter` select (first matter selected by default) and a `Title` field with an `Add to-do` button. Each to-do is a checkbox whose toggle saves `done`. It paginates 10 per page and shows `Could not load to-dos.` on failure.
- **Navigation:** the entry is labelled `To-dos`.

I rewrote the generated repository, service and route tests for these rules and added a web test for toggling `done`.

I also didn't pass `--dry-run` successfully (the CLI rejected the flag), so I ran the schematic for real and checked the result.

I kept the generated `GET /api/todos/:id` route, which you didn't ask for.
