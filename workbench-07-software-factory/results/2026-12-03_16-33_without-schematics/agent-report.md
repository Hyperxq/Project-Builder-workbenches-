Documents can now be attached to matters, through the API and the web page. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, with the new API and web tests included.

- **API:** `/api/documents` has `GET` (with `matterId` required), `POST`, `PATCH` and `DELETE`, with the 400, 404 and 403 behaviour you described. I modelled it on Matters, not on Parties. Parties skips `requireAccess` and the tenant scoping that `AGENTS.md` requires. Delete is a soft delete, and create, update and delete are recorded in the audit log, as they are for matters.
- **Database:** there is a new `documents` table in migration `20260101000009_create_documents.ts`. I also added `documents` to the table list that `resetDb` truncates in the test helpers.
- **Web:** `Documents` is in the navigation. The page has the matter select, the `Title` and `URL` form with an `Add document` button, and the paginated list with `Previous`, `Next` and `Page n of m`. It shows `Could not load documents.` on failure.
- **Matter select limit:** the select loads at most 100 matters, because that is the API's maximum page size.
- **Not added:** the web page only lists and adds documents. The API has edit and delete, but there are no buttons for them in the UI.

When the add request fails, the page shows "Could not add document." That message wasn't in your spec.

I haven't run it against a real browser or seeded data, only through the automated tests.
