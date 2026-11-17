# Split workspace active-window navigation plan

## Goal
Make each split-workspace pane visibly identifiable by its own page title, give each pane a dedicated topbar structurally separate from its main page view, and route shared sidebar selections into the currently active pane without navigating the outer app.

## Current context / assumptions
- The feature already exists in `resources/js/layouts/AppLayout.svelte`: it renders two same-origin iframes, stores pane paths/order/active index in `localStorage`, and updates iframe titles as `Window A: <page title>` / `Window B: <page title>`. These are browser-accessible iframe titles and visible page names, not separate native browser windows.
- The app shell and sidebar remain outside those frames. `resources/js/components/AppSidebar.svelte` creates shared navigation, while `resources/js/components/NavMain.svelte` renders Inertia `<Link>` elements. In split mode, ordinary sidebar navigation currently targets the outer page rather than the active iframe.
- `resources/js/app.ts` detects embedded frames and reports pane navigation/loading to the parent using same-origin `postMessage`; retain this bridge and its validation.
- The current pane markup in `resources/js/layouts/AppLayout.svelte` already has a header row above the iframe, but implementation must treat it as a dedicated topbar element distinct from the pane's main content region—not merge title/navigation controls into the main view or rely only on the iframe's `title` attribute.
- `tests/Browser/split-workspace.spec.ts` already covers independent pane navigation, pane ordering, persistence, responsive layout, and loading. Extend it rather than creating another browser harness.
- Several relevant files are already modified/untracked in the working tree, including all of the above. The implementer must inspect current diffs, preserve changes not attributable to this task, and avoid overwriting user-owned work.
- Assume “window title to control their display” means each pane has a clear visible title/control identifying the displayed page and navigation goes to the selected pane. Do not introduce actual popup/browser windows or a new multi-window framework.

## Architecture / proposed approach
Keep the existing two-pane state in `AppLayout.svelte` as the single source of truth. Structure each pane as a dedicated topbar followed by a separate main view containing its iframe; keep pane title and pane-specific navigation/control elements in the topbar, and page content/loading presentation in the main view. Add a small, typed navigation handoff from the shared sidebar to the layout: when split mode is active, a sidebar selection should be prevented from navigating the outer document, set the active pane's route, and update active-pane styling/title; when split mode is off, preserve standard Inertia navigation. Keep pane-specific page selection and ordering working independently, and use accessible visible pane labels/page titles so the user can identify which display the sidebar will control.

## Step-by-step tasks

### 1. Establish a safe baseline (2–5 minutes)
1. Run `git status --short --branch` and inspect `git diff -- resources/js/layouts/AppLayout.svelte resources/js/components/AppSidebar.svelte resources/js/components/NavMain.svelte resources/js/app.ts tests/Browser/split-workspace.spec.ts` plus untracked relevant files. Record which changes predate this task; do not discard or reset anything.
2. Confirm the installed test workflow in `package.json` and Playwright configuration. Use `pnpm run test:ui -- tests/Browser/split-workspace.spec.ts` for focused browser coverage and `pnpm run check` / `pnpm run build` for final validation.

Expected result: review of the existing workspace changes is complete; no files are changed in this discovery task.

### 2. Specify sidebar-to-active-pane behavior with a failing browser test (2–5 minutes)
1. Extend `tests/Browser/split-workspace.spec.ts` with a case that logs in, opens split view, and first confirms split mode has two pane controls.
2. Focus/activate the Window B pane selector (or click inside Window B) so it becomes active. Click the shared sidebar `Users` navigation item by its accessible role/name. Assert that the outer page stays in split mode, `#workspace-pane-1` navigates to `/admin/users`, `#workspace-pane-0` remains at its prior route, and Window B remains `aria-current="true"`.
3. Add the complementary outside-split assertion if the existing test setup supports it: clicking sidebar Users when split view is closed should navigate the outer document to `/admin/users` as before.
4. Run `pnpm run test:ui -- tests/Browser/split-workspace.spec.ts`. Verify the new behavior fails for the expected reason (outer navigation or pane unchanged), not due to selector/test setup errors.

Expected RED output: Playwright reports the newly added active-pane/sidebar test failed because sidebar navigation does not route into Window B. Existing tests should not fail from a test syntax/setup error.

### 3. Give each pane a dedicated topbar (2–5 minutes)
1. In `resources/js/layouts/AppLayout.svelte`, make the pane layout explicit: one semantic topbar/header region per pane, followed by a separate `<main>` region for that pane's iframe and loading overlay. Keep the page selector, visible Window A/B plus current page title, and move control in the topbar; do not place them inside the iframe or overlay the page content.
2. Preserve accessible names and active state: each topbar must identify its pane and displayed page, and the active pane must remain visually distinct and expose its active state semantically. Ensure the iframe's accessible `title` continues to identify the pane/page as well.
3. Keep the topbar available at narrow viewport widths, with controls wrapping or shrinking without horizontal page overflow. Do not add a new global UI component unless an existing component cannot express the required pane-local structure.
4. Extend `tests/Browser/split-workspace.spec.ts` with assertions that each pane topbar is a distinct visible element adjacent to, not inside, its main iframe view; assert both pane titles are visible and controls remain usable at the existing narrow viewport test size. Run the focused test and confirm the new structural/visibility assertion fails before implementation, then implement and rerun to pass.

Expected output: the focused Playwright test confirms two separate pane topbars and two separate main content regions, including at narrow width; both controls remain operable.

### 4. Implement the smallest navigation handoff (2–5 minutes)
1. In `resources/js/layouts/AppLayout.svelte`, add a typed event handler for a sidebar navigation request. When `splitMode` is false, ignore it. When true, prevent the originating navigation, call `setPanePath(activePane, requestedPath)`, and leave the other pane untouched.
2. In `resources/js/components/NavMain.svelte`, preserve each item’s normal Inertia `<Link>` behavior by default. Add only the minimal request emission/handler required by the project’s existing component patterns; the link click must remain ordinary navigation outside split view. Avoid a global store or a second copy of pane state.
3. Make the interaction explicit and accessible: retain the visible Window A/B labels and iframe title values, and ensure the active pane remains visibly indicated and reflected by `aria-current` after a sidebar navigation. Keep the page-specific selector value/title in sync with navigation events already received by the parent.
4. Do not change server routes, auth, page permissions, or the navigation list. Sidebar entries remain subject to existing Laravel authorization and `appNavigation()` filtering.

Expected GREEN output: rerunning the focused test in Task 2 passes and the outer document remains in split view while only the active iframe changes route.

### 5. Test title synchronization and unchanged behavior (2–5 minutes)
1. Add/extend a browser assertion in `tests/Browser/split-workspace.spec.ts` that navigates the active pane through a sidebar item and verifies that the corresponding iframe title becomes `Window B: Users` (or the exact title rendered by the Users page; inspect existing page title behavior before asserting exact text).
2. Verify the inactive pane's iframe route/title do not change, the active-pane indicator remains correct, and clicking a sidebar item outside split view still performs normal navigation.
3. Run `pnpm run test:ui -- tests/Browser/split-workspace.spec.ts`; confirm all workspace tests pass.

Expected output: Playwright reports all tests in `tests/Browser/split-workspace.spec.ts` passed; the exact count should be reported from the command, not assumed.

### 6. Review edge cases and verify the application (2–5 minutes)
1. Exercise selecting the already-current route and selecting another route in the active pane; ensure there is no outer navigation and no accidental reset of the inactive pane. Check pane title updates from iframe Inertia navigation (`resources/js/app.ts` parent message handler) as well as selector/sidebar navigation.
2. Run `pnpm run check` and `pnpm run build`. If checks surface pre-existing failures, compare against the initial working-tree state and report them without broad cleanup.
3. Run `git diff --check` and inspect the final focused diff. Confirm no route/auth changes, dependency additions, or unrelated edits were made.

Expected output: check/build pass, or their exact existing blocker is documented; `git diff --check` exits 0.

### 7. Record the completed implementation (2–5 minutes)
After implementation, append a dated task entry to `docs/summary/YYYY-MM-DD.md` using the repository’s established summary template. The task owner should report changed files, behavior, review/validation outputs, and any remaining limitations. Since this is a later implementation step, do not update the summary during plan-only work.

## Tests / validation
Use a vertical TDD cycle for each behavior slice:
1. Write the pane-topbar structural/responsive browser assertion; run `pnpm run test:ui -- tests/Browser/split-workspace.spec.ts` and confirm it fails for the missing/incorrect structure, then implement the dedicated topbar/main separation and rerun to pass.
2. Write the sidebar-to-active-pane browser regression test; run the same command and confirm failure because the sidebar does not control the active pane, then implement the typed handoff and rerun to pass.
3. Add title synchronization and non-split behavior assertions and rerun the focused browser suite.
4. Run `pnpm run check`, `pnpm run build`, and `git diff --check`.
5. Commit only if the task owner explicitly requests a commit. The repository instructions prohibit automatic commits; the plan’s usual frequent-commit preference does not override that rule.

## Risks, tradeoffs, and open questions
- “Window title” could mean an actual separate OS/browser window rather than the existing in-page pane title. This plan assumes an in-page split pane because the implementation and tests already describe two-pane workspace displays. Confirm before changing architecture if actual pop-out windows are intended.
- The phrase “topbar separate from main view” is interpreted as a dedicated pane-local header/topbar sibling to the pane's main content region, not the existing global application header or a floating overlay. Keep global shell controls distinct from both pane topbars.
- Sidebar navigation ordinarily uses Inertia and might trigger global navigation behavior or history updates. The implementer must choose a handoff mechanism that prevents outer navigation only in split mode and leaves normal behavior untouched otherwise.
- The sidebar and pane content have distinct Inertia app lifecycles. Do not assume iframe-local UI events bubble into the outer document; route the click from the sidebar’s owning document through an explicit typed callback/event.
- Only paths exposed by the existing permission-filtered sidebar should be navigable through this interaction. Continue to rely on server authorization; a client-side route allowlist is not a security boundary.
- Browser tests use fixture credentials already present in the existing test. Do not place real credentials in new code or output.
