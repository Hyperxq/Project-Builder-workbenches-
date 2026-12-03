Lawyers need to close a matter when it is finished, and we need to know when it was closed.

- Every matter returned by the API gets `closedAt`: an ISO timestamp, or `null` while the matter is open.
- `POST /api/matters/:id/close` (no body) sets the status to `closed`, sets `closedAt` to the current time and answers 200 with the updated matter.
- Closing a matter that is already closed answers 409 with `{ "error": { "code": "conflict", "message": "Matter is already closed" } }` and changes nothing.
- An unknown matter answers 404. Closing needs the same permission as editing a matter, so viewers get 403.
- Changing the status through `PATCH /api/matters/:id` keeps working as it does today.

No change in the web app is needed beyond keeping it working.

Add tests. When you are done, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.
