Documents are attached to matters, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. `builder validate` reports no findings.

I ran the repo's `resource-slice` schematic to generate the document slice, following the same shape as Matters. It produced the following:
- a migration
- the contract
- the repository, service and routes
- the web feature
- the tests

The generated code didn't match your spec, so I changed these things:
- **Validation:** `url` must be an `http` or `https` URL of at most 2000 characters. `title` is trimmed to 1–200 characters.
- **List:** `matterId` is required and must be a UUID, otherwise the answer is 400.
- **Create:** a `matterId` that isn't a matter of the same firm answers 404 with `Matter not found`.
- **Update:** `PATCH` accepts only `title` and `url`, at least one. The matter can't be changed.
- **Database:** `documents.matter_id` has a foreign key to `matters`.
- **Documents page:** it has the `Matter` select (first matter selected by default) and the `Title` and `URL` fields with an `Add document` button. Documents show as `<title> - <url>`, 10 per page, with `Previous`, `Next` and `Page n of N`. A failed load shows `Could not load documents.`
- **Tests:** I rewrote the generated API and page tests around real matters. They cover cross-firm access, validation, patching, and deleting twice (404 the second time).

The `Documents` navigation entry is in place.

One limit: the `Matter` select loads only the first 100 matters, so a firm with more than that won't see the rest.

I haven't run the migration or the web app by hand. The migration only ran through the API tests, which create their own database.
