We need to keep track of our clients. Add **Clients** to the app.

A client has a `name` (required, 1 to 200 characters after trimming), an `email` (required, a valid email address, at most 200 characters) and an optional `phone` (1 to 50 characters after trimming).

API under `/api/clients`, working like matters do:

- `GET /api/clients` lists clients, newest first, as `{ "items": [...], "page", "pageSize", "total" }`. It takes `page` (default 1) and `pageSize` (default 20, at most 100).
- `POST /api/clients` creates a client from `{ name, email, phone? }` and answers 201 with the client. A missing `phone` is stored as `null`.
- `GET /api/clients/:id` answers the client.
- `PATCH /api/clients/:id` changes any of `name`, `email` and `phone` (`phone: null` clears it). At least one field is required.
- `DELETE /api/clients/:id` answers 204. The client then no longer shows up in the list and `GET` answers 404.

A client is `{ id, name, email, phone, createdAt, updatedAt }` with `phone` being a string or `null`. Invalid input answers 400, an unknown or deleted client answers 404 with message `Client not found`, both in the usual error format. Viewers can only read, members can also create and update, and only admins can delete. Each firm only sees its own clients.

In the web app, add a `Clients` entry to the navigation. The page has the heading `Clients`, a form with the fields `Name`, `Email` and `Phone` (phone is optional) and a `Create client` button, and a list showing each client as `<name> (<email>)`. The list is paginated 10 per page with `Previous` and `Next` buttons and the text `Page <n> of <total pages>`, like Matters. It shows `Loading clients...` while loading and `Could not load clients.` on failure.

Add tests. When you are done, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.
