The default page size is now 25. A request without `pageSize` returns `pageSize: 25` and up to 25 items. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

The change is one line in `packages/contracts/src/common.ts`, where the shared pagination schema sets the default. The maximum is still 100. An explicit `pageSize` is handled as before. Matters and clients both build their list queries from that schema, so both endpoints get the new default. I didn't change the web app.

I added a test, `defaults to 25 items per page`, in `apps/api/src/modules/matters/matters.routes.test.ts`. It creates 26 matters, lists them with no `pageSize`, and checks for `pageSize` 25, 25 items and a total of 26. I only added it for matters, because both endpoints share the same schema.

I didn't run `builder validate`.
