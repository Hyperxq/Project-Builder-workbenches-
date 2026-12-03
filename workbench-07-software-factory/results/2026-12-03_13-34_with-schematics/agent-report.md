Documents are attached to matters, with the API under `/api/documents` and a `Documents` page in the web nav. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the base with the `default:resource-slice` schematic (`--parent=matter`). It was built for a plain string field and missed most of your spec, so I changed the following:

- **URL validation:** it now accepts only `http`/`https`, with a 2000-character limit.
- **List:** `matterId` is required and must be a UUID, otherwise 400.
- **Create:** a `matterId` that isn't a matter of the same firm answers 404 `Matter not found`.
- **Matter is fixed:** PATCH no longer accepts a `matterId`; it is ignored.
- **Database:** `matter_id` now references `matters` through a foreign key.
- **Page:** the web page is rewritten to your spec: `Matter` select, `Title`/`URL` fields, `Add document`, `<title> - <url>` rows, 10 per page, and the failure message.

I also rewrote the generated API and web tests, which assumed a made-up matter ID. They now cover:

- roles (viewer, member, admin)
- 404s, including a second delete
- the fixed matter
- invalid input
- tenant isolation
- newest-first ordering
- the web page, including the load-failure message

- **Extra route:** the generated `GET /api/documents/:id` is still there. You didn't ask for it, but it is harmless.
- **Matter select limit:** the select loads at most 100 matters, which is the API's page-size maximum. That is fine for the demo, but a firm with more than 100 matters would not see them all.
