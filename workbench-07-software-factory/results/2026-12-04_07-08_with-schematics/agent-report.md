Documents can now be attached to matters, through the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings. I haven't started the app or clicked through the new page. The web side is only exercised by the page tests.

I generated the slice with the `default:resource-slice` schematic (parent `matter`, fields `title` and `url`), then adjusted it to your spec. These changes are on top of the generated code:

- **URL validation:** `url` must be an `http` or `https` URL of at most 2000 characters. `title` is trimmed to 1–200 characters.
- **Create:** a `matterId` that isn't a matter of the same firm answers 404 `Matter not found`. The check goes through the matters repository, so other firms' matters count as not found.
- **List:** `matterId` is required and must be a UUID, otherwise the answer is 400.
- **Update:** `PATCH` accepts only `title` and `url`, and a `matterId` in the body is ignored.
- **Web page:** it has the `Matter` select (first matter selected by default) and the `Title` and `URL` fields with the `Add document` button. The list shows `<title> - <url>` with `Previous`/`Next`, and `Page n of N` shows 10 per page. A failed load shows `Could not load documents.`.

The matters select loads at most 100 matters, which is the API's maximum page size. A firm with more than 100 matters wouldn't see the rest in the dropdown.

I added repository, service, route and page tests, including the 404 for a matter from another firm, the 400 cases, and a second delete answering 404.

The generated `GET /api/documents/:id` endpoint is still there. You didn't ask for it, but I left it in because it's harmless and the generated tests use it.

I didn't add a database foreign key from `matter_id` to matters. The service checks that the matter exists when a document is created.
