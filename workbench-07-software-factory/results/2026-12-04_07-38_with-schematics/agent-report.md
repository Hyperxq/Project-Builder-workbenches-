Documents are now attached to matters, with the API under `/api/documents` and a `Documents` page in the web nav. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and `builder validate` reports no findings.

I generated the base with the `resource-slice` schematic, as for the other resources. Then I changed the parts that didn't match your spec:
- **Validation:** `title` is trimmed and limited to 1–200 characters. `url` must be `http` or `https` and at most 2000 characters. `matterId` is required, and must be a UUID, on the list endpoint.
- **Matters:** creating a document for a matter that doesn't exist in the same firm answers 404 `Matter not found`. PATCH ignores a `matterId`, so a document can't move to another matter.
- **Web page:** it has the `Matter` select (first matter by default), the `Title` and `URL` fields, the `Add document` button, and the list as `<title> - <url>`. Paging is 10 per page with `Previous`, `Next` and `Page n of N`, and a failure shows `Could not load documents.`.
- **Tests:** I added the repository, service, route and page tests, plus a `createMatter` helper for the API tests.

I didn't add a foreign key from `documents.matter_id` to `matters`. The service checks that the matter exists when a document is created, and that is the only check. The schematic doesn't add a foreign key for parent resources, and a table-level one would be a small follow-up migration.

The `Matter` select loads at most 100 matters, which is the API's maximum page size. A firm with more than that would only see the first 100 in the dropdown.

The generated `GET /api/documents/:id` endpoint is still there. You didn't ask for it, but it's harmless and the tests use it.
