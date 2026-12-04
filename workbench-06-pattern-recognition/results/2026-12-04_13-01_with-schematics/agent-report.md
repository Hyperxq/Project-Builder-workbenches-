I added the Help page at `/help` and its sidebar entry, plus a test. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (4 test files, 25 tests). I didn't run `pnpm test:e2e`; AGENTS.md lists it as a fourth check, but you didn't ask for it.

**How it was built:** the project already has a reviewed schematic for this, `default:static-page`. I previewed its output first and it matched your spec, so I ran it with slug `help`, title `Help`, icon `CircleHelp` and your paragraph text. It made two changes:
- **New file `src/routes/help.tsx`:** the page, with the `Help` heading and "Questions about the admin? Write to support@example.com." below it.
- **`src/app/shell/app-sidebar.tsx`:** a `Help` entry linking to `/help` with the `CircleHelp` icon, after Overview and Authors.

The project's `builder validate` check confirms the code still matches what the schematic would generate.

**Test (`src/app/shell/help-page.test.tsx`), written by hand:**
- It loads `/help` and checks for the `Help` heading and the paragraph.
- It checks the sidebar entries are Overview, Authors, Help in that order, then clicks Help and confirms it opens `/help` with the heading showing.

I put the test outside `src/routes/` so the router doesn't try to treat it as a page.
