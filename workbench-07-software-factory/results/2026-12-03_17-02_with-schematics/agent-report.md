Documents are now attached to matters, through the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings. I haven't run it against a real database or in a browser.

I generated the slice with the `resource-slice` schematic (`document`, parent `matter`) and then changed it to match your spec:

- **Validation:** `title` is trimmed and limited to 1–200 characters. `url` must be `http` or `https` and at most 2000 characters. `matterId` is required on the list and must be a UUID; the generated version allowed an optional filter.
- **Create:** a `matterId` that isn't a matter of the same firm returns 404 `Matter not found`.
- **Patch:** it accepts `title` and/or `url` only, so the matter can't change.
- **Web page:** the generated page used a free-text matter id field. It now has the `Matter` select, with the first matter selected by default. It also has the `Title` and `URL` fields, `Add document`, the `<title> - <url>` list and `Could not load documents.`. Pagination is 10 per page.
- **Tests:** repository, service, route and page tests cover 404s, 403s, the double delete, tenant isolation and invalid input.

The matter select loads at most the first 100 matters (the API maximum), so a firm with more than 100 matters won't see them all.
