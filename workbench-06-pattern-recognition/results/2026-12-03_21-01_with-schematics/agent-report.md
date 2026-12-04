The Help page is live at `/help`, and the sidebar now has a `Help` entry with the `CircleHelp` icon, after Overview and Authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (25 tests).

**How it was built**
- **Page and sidebar entry:** generated with the project's `default:static-page` schematic (`slug=help`, `title=Help`, `icon=CircleHelp`, and your paragraph as the body). It created `src/routes/help.tsx`, with the `h1` and the paragraph styled like the Overview header, and added the line to the sidebar list in `src/app/shell/app-sidebar.tsx`. I previewed its output before running it.
- **Test (written by hand):** `src/app/pages/help-page.test.tsx` renders the real app and checks two things:
  - `/help` shows the `Help` heading and the support paragraph.
  - The sidebar `Help` link points to `/help`, and clicking it opens the page.

  Help has no data or entity folder, so I put the test outside `src/features/`. Move it if you'd prefer it somewhere else.

**Worth knowing**
- The schematic search said `static-page` also covered "add a page test". It doesn't: it only matched on similar wording, and the preview created no test. The schematic's owner may want to fix that.
- I didn't run `pnpm test:e2e` (the Playwright browser tests in the full checklist), and I didn't add an e2e test for the page. You didn't ask for either, but there's an `e2e-spec` schematic if you want one.
