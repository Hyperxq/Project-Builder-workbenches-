Documents can now be attached to matters, through the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **API:** `/api/documents` has list, create, update and delete, with the roles, error messages and status codes you specified. It follows the Matters structure rather than the older Parties code. Deletes are soft, and create, update and delete are written to the audit log like Matters.
- **Validation:** `title` is trimmed and must be 1 to 200 characters. `url` must be `http` or `https` and at most 2000 characters. The matter can't be changed by a PATCH; a `matterId` sent in the body is ignored.
- **Web:** there is a `Documents` entry in the navigation. The page matches your description, with `Matter` select, `Title` and `URL` form, `Add document` button, and the 10-per-page list with `Previous`, `Next` and `Page <n> of <total pages>`. It shows `Could not load documents.` on failure.
- **Tests:** repository, service and route tests for the API, plus a page test for the web app. They cover roles, tenant isolation, validation, pagination, the double delete and the 404 messages.
- **Database:** I added a migration for the `documents` table and added `documents` to the table reset in `resetDb`. Run `pnpm db:migrate` before the demo.

- **No delete or edit in the web app:** the web page only lists and adds documents, since you didn't ask for more.
- **100 matters in the select:** the `Matter` select loads at most the first 100 matters, because that is the API's maximum page size.
- **Orphaned documents:** deleting a matter does not delete its documents. They stay in the database but can no longer be added to or reached through that matter.
