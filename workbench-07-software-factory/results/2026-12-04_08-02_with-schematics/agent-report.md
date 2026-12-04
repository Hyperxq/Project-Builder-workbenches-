To-dos are in: the API under `/api/todos`, the migration, the `To-dos` page and nav entry, and tests at every layer. `pnpm typecheck`, `pnpm lint`, `pnpm test` and `builder validate` all pass, with no findings from `builder validate`.

I started from the `resource-slice` schematic, run with `--parent=matter`. I then rewrote most of its output to match your spec. The generated list, create and update didn't check the matter or assignee, and the list wasn't ordered or filtered as you asked.

- **API:** The behaviour follows your spec. Two choices of mine:
  - `PATCH` rejects a body that only contains `matterId`, because the matter can't change and it counts as no valid field.
  - An assignee counts as belonging to the firm if the user has a membership in that tenant. I checked memberships because `users` has no tenant column.
- **Web:** The nav entry reads `To-dos` and the page works as you described. The matter select loads up to 100 matters, so a firm with more than 100 would not see the rest.
- **Tests:** Repository, service and route tests for the API, and a page test with MSW handlers that includes the failure message. The MSW mock doesn't apply the done-first ordering, so the page test doesn't check it. The API tests do.
