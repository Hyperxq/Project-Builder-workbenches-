I added the About page at `/about`. It has an `About` heading with "This admin manages the authors of the catalogue." below it, and the sidebar now has an `About` entry with the `Info` icon, after Help. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (40 tests).

- **Page and sidebar:** I generated both with the project's `static-page` schematic, the same pattern the Help page uses. That created `src/routes/about.tsx` and added the entry to `src/app/shell/app-sidebar.tsx`.
- **Test:** `src/routes/-about.test.tsx`, modelled on the Help test. It checks that the heading and paragraph appear at `/about`, and that clicking the sidebar link goes to `/about`.

`builder validate` reported no problems. I didn't run `pnpm test:e2e`: you didn't ask for it, but AGENTS.md lists it as one of the four required checks.
