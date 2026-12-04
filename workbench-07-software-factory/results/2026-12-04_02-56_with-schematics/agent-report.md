Documents are attached to matters now, in the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the base with the `default:resource-slice` schematic (`document`, parent `matter`, fields `title` and `url`). I then changed what it produced to match your spec:

- **Validation:** `url` accepts only `http` or `https`, up to 2000 characters. `title` is trimmed to 1–200 characters. `matterId` is required and must be a UUID when listing.
- **Update:** PATCH takes `title` and/or `url`, at least one. A `matterId` in the body is ignored, so the matter can't change.
- **Matter check:** creating a document for a matter that isn't in your firm answers 404 `Matter not found`.
- **Database:** the `documents.matter_id` column has a foreign key to `matters`. This is something I added, not something you asked for.
- **Web:** the page has the heading `Documents` and a nav entry. A `Matter` select lists matters by title, with the first selected by default. The page also has the `Title` and `URL` form with an `Add document` button, and the document list. The list shows `<title> - <url>`, 10 per page, with `Previous`/`Next`, `Page n of m` and `Could not load documents.` on failure.
- **Tests:** repository, service, route and page tests cover validation, roles, tenant isolation, 404s and pagination.

- **Matter select cap:** it loads at most 100 matters, which is the API's maximum page size. A firm with more than 100 matters won't see the rest in the dropdown.
- **No edit or delete in the UI:** the page can list and add documents. Update and delete exist only in the API.
- **Extra endpoint:** the schematic also generated `GET /api/documents/:id`. I left it in, and it follows the same access rules as the list.
