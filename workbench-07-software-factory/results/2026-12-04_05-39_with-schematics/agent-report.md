Documents are attached to matters and work end to end, API and web. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` generator and then changed its output to match your spec. The generated code didn't match it in several places:
- **Validation:**
  - `url` must be `http` or `https`, at most 2000 characters.
  - `title` is trimmed to 1–200 characters.
  - `PATCH` cannot change `matterId`.
- **Listing:** `matterId` is required and must be a UUID. Without it, or with a non-UUID, the list returns 400.
- **Creating:** a `matterId` that isn't a matter of the same firm returns 404 `Matter not found`. The documents table also has a foreign key to matters.
- **Web page:** I replaced the generated page. It now has the `Matter` select (first matter selected by default), `Title` and `URL` fields, an `Add document` button, and `<title> - <url>` rows. It paginates 10 per page with `Previous`, `Next` and `Page <n> of <total>`, and shows `Could not load documents.` on failure.

I rewrote the generated tests to cover the roles, the 404s and the other-firm cases. They also cover newest-first order, pagination, the validation cases, matter switching and the load-failure message.

I didn't run the web app in a browser, so the page is covered by tests only.

The `Matter` select loads the first 100 matters, which is the API's page-size maximum, so a firm with more than 100 matters won't see the rest in it.
