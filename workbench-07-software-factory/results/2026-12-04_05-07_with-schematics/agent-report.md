Documents are attached to matters now, in the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the base with the repo's `resource-slice` schematic, using `matter` as the parent resource. I then changed the generated code to match your spec:

- **URL validation:** `url` must be an http or https URL of at most 2000 characters. `title` is trimmed and limited to 1–200 characters.
- **List endpoint:** `GET /api/documents` requires `matterId`. A missing or non-UUID value gives 400.
- **Create:** a `matterId` that isn't a matter of the same firm gives 404 with `Matter not found`.
- **Update:** PATCH only changes `title` and `url`, and needs at least one of them. The matter can't be changed.
- **Delete:** a second delete gives 404, since deletes are soft.
- **Web page:** the `Documents` page has the Matter select, the Title/URL form with `Add document`, and the list shown as `<title> - <url>`. Pagination and the error text follow your wording.
- **Matter select limit:** the Matter select loads at most the first 100 matters (the API's maximum page size). A firm with more would not see the rest.
- **Tests:** repository, service, route and page tests, including the cross-firm matter, URL, matter-id, immutable-matter and double-delete cases.

I didn't add a test that a member gets 403 on delete.
