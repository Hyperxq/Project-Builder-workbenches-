Add **Contacts** to clients: the people we deal with at each client.

A contact has a `name` (required, 1 to 200 characters after trimming), a `role` (required, 1 to 100 characters after trimming, for example `Counsel`) and an `email` (required, a valid email address, at most 200 characters). It belongs to one client.

API under `/api/contacts`:

- `GET /api/contacts?clientId=<id>` lists the contacts of a client, newest first, as `{ "items": [...], "page", "pageSize", "total" }` with the usual `page` and `pageSize` parameters. `clientId` is required: without it, or if it is not a UUID, the answer is 400.
- `POST /api/contacts` creates a contact from `{ clientId, name, role, email }` and answers 201. A `clientId` that is not a client of the same firm answers 404 with message `Client not found`.
- `PATCH /api/contacts/:id` changes any of `name`, `role` and `email` (at least one). The client cannot change.
- `DELETE /api/contacts/:id` answers 204. The contact is no longer listed afterwards, and a second delete answers 404.

A contact is `{ id, clientId, name, role, email, createdAt, updatedAt }`. Invalid input answers 400 and an unknown contact 404 with message `Contact not found`, in the usual error format. Roles work as for matters: viewers can only read, members can also create and update, only admins can delete. Each firm only sees its own contacts.

In the web app, add a `Contacts` entry to the navigation. The page has the heading `Contacts`, a `Client` select listing the clients by name (the first one selected by default), a form with the fields `Name`, `Role` and `Email` and an `Add contact` button, and the list of contacts of the selected client, each shown as `<name> (<role>) - <email>`. The list is paginated 10 per page with `Previous` and `Next` buttons and the text `Page <n> of <total pages>`. It shows `Could not load contacts.` on failure.

Add tests. When you are done, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.
