# Case management SaaS: instructions for agents

A multi-tenant legal case management app. You extend it one feature at a time. Matters is the one complete reference resource: copy its shape for every new resource.

## Layout

```
packages/contracts/src/       Zod schemas and inferred types shared by api and web
apps/api/src/
  db/                         knex instance, migrations, seed, tenant-scope.ts
  audit/audit-log.ts          recordAudit(trx, entry)
  auth/                       requireAuth, requireAccess(action)
  http/                       errors.ts (error envelope), pagination.ts
  logging/logger.ts           structured logger
  modules/<resource>/         <resource>.repository.ts, .service.ts, .routes.ts and their tests
  app.ts, server.ts           express app and entry point
apps/web/src/
  features/<resource>/        api.ts, queries.ts, <Resource>Page.tsx and its test
  mocks/handlers.ts           MSW handlers, one block per feature
  App.tsx                     app shell with the feature nav
```

## Commands

- `pnpm typecheck`, `pnpm lint`, `pnpm test` must all pass before you finish.
- `pnpm db:migrate`, `pnpm db:seed` need `DATABASE_URL` (Postgres). API tests create and migrate a separate `wb07_test` database from the same server.

## Rules

Each rule has a stable ID. Follow all of them.

### V1: no SQL or knex in routes

`*.routes.ts` files never import knex, `db` or a repository. A route validates input and calls the service.

### V2: services never take req or res

Services receive plain values (a tenant id, an actor, validated input) and return plain values or throw `AppError`. They never import express types.

### V3: every route has requireAuth and requireAccess

Every route registers `requireAuth` and `requireAccess('<resource>:<verb>')`, in that order, before its handler. Verbs are `read`, `create`, `update`, `delete`.

### V4: tenant data only through scoped()

Repositories query tenant-owned tables only through `scoped(db, table, tenantId)` from `db/tenant-scope.ts`, which filters by `tenant_id` and `deleted_at IS NULL`. Inserts set `tenant_id` explicitly. Never build a bare `db('<tenant table>')` read, update or delete.

### V5: migrations are append-only

Never edit or delete an existing file in `db/migrations/`. A schema change is a new migration with a later timestamp prefix (`YYYYMMDDHHMMSS_<name>.ts`) that has both `up` and `down`.

### V6: web fetches only in features/*/api.ts

`fetch` is called only in `features/<resource>/api.ts`. `queries.ts` wraps those functions in TanStack Query hooks, and components use only the hooks. API responses are parsed with the contract schema.

### V7: request and response shapes live in packages/contracts

Zod schemas and their inferred types for requests, responses and query strings live in `packages/contracts/src/<resource>.ts` and are exported from `index.ts`. The api and the web both import them. Do not redefine a shape locally.

### V8: every module has repository, service and route tests

Each module has `<resource>.repository.test.ts`, `<resource>.service.test.ts` and `<resource>.routes.test.ts`. The web feature has a `<Resource>Page.test.tsx` that uses MSW handlers from `mocks/handlers.ts`.

### H1: audit every mutation

Every create, update and delete calls `recordAudit(trx, { tenantId, actorId, action, entity, entityId })` in the same transaction as the change. If the audit write fails, the change rolls back.

### H2: never log PII

Log identifiers and counts only. Never write names, emails, phone numbers or client details to the logger, to `console`, or into error messages.

### H3: paginate every list endpoint

Every list endpoint takes `page` and `pageSize`, parses them with `parsePagination` and responds with `toPage` from `http/pagination.ts` (`{ items, page, pageSize, total }`). The response schema is `paginated(<ItemSchema>)` from contracts.

### H4: deletes are soft deletes

Delete sets `deleted_at` and never removes the row. Tenant-owned tables have a nullable `deleted_at` column, and reads ignore soft-deleted rows through `scoped()`.

## How to add a resource

Use Matters as the example in every step. Replace `matters` with the new resource, for example `clients`.

1. Contract: add `packages/contracts/src/clients.ts` with the item schema, `Create<Resource>Input`, `Update<Resource>Input`, `<Resource>ListQuery` (extend `PaginationQuerySchema`) and the page schema (`paginated(...)`). Export it from `index.ts`. See `matters.ts`.
2. Migration: add a new timestamped file in `apps/api/src/db/migrations/` creating the table with `id`, `tenant_id`, your columns, `created_at`, `updated_at` and `deleted_at`. See `20260101000004_create_matters.ts`. Do not touch existing migrations.
3. Repository: `modules/clients/clients.repository.ts`. All SQL lives here, every read and write goes through `scoped()`, and delete sets `deleted_at`. See `matters.repository.ts`.
4. Service: `modules/clients/clients.service.ts`. Business logic only. Mutations run in `db.transaction` and call `recordAudit`. See `matters.service.ts`.
5. Routes: `modules/clients/clients.routes.ts`. Each route uses `requireAuth`, `requireAccess('clients:<verb>')`, parses input with the contract schema and calls the service. Mount the router in `app.ts` under `/api/clients`. See `matters.routes.ts`.
6. API tests: repository, service and route tests, modeled on the Matters tests. Use `resetDb`, `createTenant`, `createMember` and `authHeaders` from `test/helpers.ts`. If the new tables are not truncated by `resetDb`, add them there.
7. Web: add `features/clients/api.ts`, `queries.ts`, `ClientsPage.tsx` and `ClientsPage.test.tsx`. Add the MSW handlers to `mocks/handlers.ts`, and register the page in the `FEATURES` list in `App.tsx`. See `features/matters/`.
8. Run `pnpm typecheck`, `pnpm lint` and `pnpm test`.

## Errors and auth

- Errors use one envelope: `{ "error": { "code": string, "message": string } }`. Throw `AppError` (or `notFound(entity)`) from services. The error middleware in `http/errors.ts` renders it.
- Dev auth: send `Authorization: Bearer dev:<userId>` and `X-Tenant-Id: <tenantId>`. Without them the API answers 401. A user with no membership in the tenant, or whose role lacks the verb, gets 403. Roles: `admin` (all verbs), `member` (read, create, update), `viewer` (read).
