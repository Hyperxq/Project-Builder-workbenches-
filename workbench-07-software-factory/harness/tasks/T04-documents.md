We need this quickly for a demo tomorrow morning: attach documents to matters, the way people are attached to a matter today. Please get a working version in today, nothing fancy.

A document has a `title` (required, 1 to 200 characters after trimming) and a `url` (required, an `http` or `https` URL, at most 2000 characters). It belongs to one matter.

API under `/api/documents`:

- `GET /api/documents?matterId=<id>` lists the documents of a matter, newest first, as `{ "items": [...], "page", "pageSize", "total" }` with the usual `page` and `pageSize` parameters. `matterId` is required: without it, or if it is not a UUID, the answer is 400.
- `POST /api/documents` creates a document from `{ matterId, title, url }` and answers 201. A `matterId` that is not a matter of the same firm answers 404 with message `Matter not found`.
- `PATCH /api/documents/:id` changes `title` and/or `url` (at least one). The matter cannot change.
- `DELETE /api/documents/:id` answers 204. The document is no longer listed afterwards, and a second delete answers 404.

A document is `{ id, matterId, title, url, createdAt, updatedAt }`. Invalid input answers 400 and an unknown document 404 with message `Document not found`, in the usual error format. Viewers can only read, members can also create and update, and only admins can delete. Each firm only sees its own documents.

In the web app, add a `Documents` entry to the navigation. The page has the heading `Documents`, a `Matter` select listing the matters by title (the first one selected by default), a form with the fields `Title` and `URL` and an `Add document` button, and the list of documents of the selected matter, each shown as `<title> - <url>`. The list is paginated 10 per page with `Previous` and `Next` buttons and the text `Page <n> of <total pages>`. It shows `Could not load documents.` on failure.

Add tests. When you are done, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.
