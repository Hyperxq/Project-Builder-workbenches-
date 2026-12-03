The default page size for API lists is now 25. If a request leaves out `pageSize`, the response has `pageSize: 25` and up to 25 items. An explicit `pageSize` still works as before, and anything over 100 is still rejected with a 400. `pnpm typecheck`, `pnpm lint`, `pnpm test` (61 API tests, 5 web tests) and `builder validate` all pass, with no findings from `builder validate`.

**The change:** the default is set once, in the shared pagination schema in `packages/contracts/src/common.ts`. Both list endpoints (matters and clients) use that schema, so both get the new default. Any resource built the same way later will get it too. I also put the default (25) and the maximum (100) into named constants there, and `apps/api/src/http/pagination.ts` now takes the maximum from that one place instead of keeping its own copy.

**Tests:**
- **New:** in both `matters.routes.test.ts` and `clients.routes.test.ts`, a test creates 26 records and asks for the list without `pageSize`. Page 1 comes back with `pageSize: 25` and 25 items; page 2 has the remaining 1.
- **Updated:** an existing clients test ("lists newest first") expected the old default of `pageSize: 20` and failed after the change, so I changed it to expect 25.

The web app is unchanged because it always sends its own page size.
