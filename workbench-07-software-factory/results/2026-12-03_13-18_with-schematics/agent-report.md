Documents can now be attached to matters, with the API, migration, and web page all in place. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass (106 API tests, 13 web tests), and `builder validate` reports no findings. I haven't committed.

**What's in place**
- **Contract** (`packages/contracts/src/documents.ts`): title 1–200 characters after trimming, and an `http`/`https` URL of at most 2000 characters. `GET` requires `matterId`.
- **Migration** `20261203150000_create_documents.ts`: a new file, nothing existing edited.
- **API** (`/api/documents`), in the same layout as Matters:
  - List is newest first, paginated, and returns 400 without a UUID `matterId`.
  - Create returns 404 `Matter not found` for another firm's or a deleted matter, and writes nothing in that case.
  - Update changes only title and URL, and at least one is required.
  - Delete is soft, so a second delete returns 404 `Document not found`.
  - Permissions follow the role table, and each change is written to the audit log.
- **Web**: a `Documents` nav entry and page with the matter select (first matter by default), the form, the `<title> - <url>` list, 10-per-page pagination, and the error text.
- **Tests**: repository, service and route tests for the API, and a page test that uses MSW handlers.

**Decisions to check**
- **Parties not copied.** The parties module is the closest existing example of attaching things to a matter, but it skips `requireAccess`, runs SQL in routes, and is on the conventions baseline as a known violation. I followed AGENTS.md and copied Matters instead.
- **Generator not used.** The `resource-slice` schematic failed its dry run on the `parent` input, and its generic output would have needed rewriting anyway. I wrote the files by hand.
- **`matterId` on PATCH is ignored, not rejected.** It's stripped like any unknown field, so the document keeps its matter. Sending only `matterId` returns 400 for "at least one field". Say if you'd rather a PATCH with `matterId` be rejected outright.
- **Matter picker shows up to 100 matters.** That's the API's page cap; a firm with more matters would need paging in the select.
- **No seed data.** The demo will start with an empty Documents list, so add one before showing it.
