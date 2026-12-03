On a client we need to see everyone involved in its matters. Add `GET /api/clients/:id/parties`, which lists the parties of every matter linked to that client (the `clientId` of a matter), newest first, as `{ "items": [...], "page", "pageSize", "total" }` with the usual `page` and `pageSize` parameters.

- Each item is a party as the other party endpoints return it, with its `matterId`.
- Parties of matters that are not linked to the client, and parties of deleted matters, are not listed. A client with no linked matters answers an empty page.
- An unknown client, or one of another firm, answers 404 with message `Client not found`. An `:id` that is not a UUID answers 400, both in the usual error format.
- Anyone who can read the firm's data can use it, viewers included. Without credentials the answer is 401, and a user who does not belong to the firm gets 403.

No change in the web app is needed.

Add tests. When you are done, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.
