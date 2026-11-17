# Component-by-component application shell refactor

## Goal
Refactor the shared authenticated application body into clearly owned sidebar, global topbar, and page-content components while preserving page rendering, split-workspace behavior, navigation, and accessibility.

## Current context / assumptions
- Interpret “the page component” as the authenticated app shell/body that contains the sidebar, global topbar (sidebar toggle, breadcrumbs, header actions), and the page/workspace content—not every page under `resources/js/pages/`.
- `resources/js/layouts/app/AppSidebarLayout.svelte` currently composes `AppSidebar.svelte`, `AppSidebarHeader.svelte`, `AppContent.svelte`, `AppShell.svelte`, and the toaster. `resources/js/components/ui/sidebar/sidebar-inset.svelte` provides the main landmark through the existing `AppContent` sidebar branch.
- `resources/js/layouts/AppLayout.svelte` is the shared authenticated layout and currently owns both the shell integration and split-workspace state/rendering. It includes saved state restoration, pane route/title/loading state, sidebar click interception, iframe message handling, pane ordering, header actions, and the maintenance warning dialog.
- Existing page-level shell pieces already exist and should be reused rather than duplicated: `resources/js/components/AppSidebar.svelte`, `resources/js/components/AppSidebarHeader.svelte`, `resources/js/components/AppContent.svelte`, and `resources/js/components/AppShell.svelte`.
- Workspace-specific Playwright coverage already exists in `tests/Browser/split-workspace.spec.ts`; it checks pane navigation, loading, layout, active pane, persistence, and the global header/workspace separation. The browser fixture serves compiled assets from `public/build`, so rebuild after source edits before trusting browser output.
- This repository starts with many unrelated modified and untracked files. Before implementation, inspect `git status` and relevant diffs; treat all pre-existing edits as user-owned. Do not reset, stage, or reformat unrelated files.
- This is a structure-only refactor. Preserve current public APIs, routes, auth gates, breadcrumb values, global header actions, responsive layout, stored split-workspace format, and actual iframe navigation behavior. Do not migrate every `resources/js/pages/**/*.svelte` page.

## Architecture / proposed approach
Keep `AppSidebarLayout.svelte` as the explicit composition point for sidebar + global topbar + page body, reusing its existing components and keeping the global topbar as a sibling above the main content region. Reduce `AppLayout.svelte` by extracting the repeated pane presentation into a focused feature component while leaving workspace state, persistence, and same-origin navigation coordination in one owner until there is evidence that a separate state abstraction is needed. Add further component boundaries only when one component has a distinct responsibility and testable contract; do not create generic wrappers or pass DOM/event details through several layers unnecessarily.

## Step-by-step tasks

### 1. Establish a clean baseline and component map (2–5 minutes)
1. Run `git status --short --branch` and inspect only relevant changes with `git diff -- resources/js/layouts/AppLayout.svelte resources/js/layouts/app/AppSidebarLayout.svelte resources/js/components/AppSidebar.svelte resources/js/components/AppSidebarHeader.svelte resources/js/components/AppContent.svelte resources/js/components/AppShell.svelte tests/Browser/split-workspace.spec.ts`.
2. Trace the current composition by reading those files and `resources/js/components/ui/sidebar/sidebar-inset.svelte`; note which element owns the existing main landmark and where header actions/breadcrumbs are passed.
3. Record the current behavior through the existing browser suite before any extraction:

```sh
pnpm run build
pnpm exec playwright test tests/Browser/split-workspace.spec.ts
```

Expected output: build exits 0 (the optional `fontaine` notice may remain); Playwright reports all tests passed. If the baseline fails, stop and report pre-existing failures before refactoring.

### 2. Add shell-level characterization coverage (2–5 minutes)
1. Extend `tests/Browser/split-workspace.spec.ts` with one focused test that verifies the authenticated shell exposes a sidebar, a single global topbar with the sidebar toggle and breadcrumbs, and a separate page-content region. In split mode, assert that “Close split view” stays in the global topbar and the workspace view remains a sibling region below it.
2. Assert observable semantics and behavior rather than implementation-specific classes: one global header, one existing main landmark, the sidebar toggle, breadcrumb navigation when breadcrumb props are present, and workspace panes within the content region.
3. Run the focused browser test against the current implementation to confirm the test selector/setup is valid. This is characterization coverage for a behavior-preserving refactor; if it fails, fix the test/setup first and record the real pre-refactor behavior rather than inventing a new requirement.

Exact command:

```sh
pnpm run build
pnpm exec playwright test tests/Browser/split-workspace.spec.ts
```

Expected output: build succeeds and the new characterization test passes against current behavior. Do not claim a RED result for a pure extraction if the user-facing behavior already exists.

### 3. Extract pane presentation as a single component (2–5 minutes)
1. Create `resources/js/components/workspace/WorkspacePane.svelte` to own exactly one pane’s presentational section: pane label/active state, its local title and selector row, its named main-view region, iframe, and pane-local loading overlay.
2. Give it explicit typed props for the current pane index/label/title/path/source/loading/active state and required callbacks for selection, activation, reordering, frame load, and dragging. Reuse the existing `Button`, `Select.Searchable`, `Spinner`, and `ArrowLeftRight`; do not add dependencies or duplicate shared UI primitives.
3. Keep route validation, localStorage, window event listeners, iframe `postMessage` validation, and `panes` mutations in `resources/js/layouts/AppLayout.svelte`; pass state down and callbacks up instead of introducing a second pane-state owner.
4. Before moving markup, add a focused browser assertion (or extend the current one) for pane accessible names, visible current-page title, independent busy state, and iframe title. Run the targeted test first; then extract markup without changing its external behavior and rerun.

Commands and expected outputs:

```sh
pnpm run build
pnpm exec playwright test tests/Browser/split-workspace.spec.ts -g 'pane navigation is independent'
```

Expected output: build exits 0 and the targeted scenario passes; Window A/B titles, active styling, selectors, and frame loading remain unchanged.

### 4. Simplify `AppLayout.svelte` to orchestrate shell/workspace modes (2–5 minutes)
1. In `resources/js/layouts/AppLayout.svelte`, keep maintenance-warning handling, breadcrumb/header action composition, split-mode entry/exit, and the conditional choice between normal page children and split workspace.
2. Replace the pane header/iframe markup with `<WorkspacePane ... />` instances inside the existing workspace content region. Keep `AppSidebarLayout.svelte` as the owner of the sidebar/topbar/content composition; do not move the sidebar into an iframe or pane component.
3. Keep the global topbar close/open action and breadcrumbs in `resources/js/components/AppSidebarHeader.svelte` through the existing `headerActions`/`breadcrumbs` contract. Do not reintroduce nested `<main>` landmarks; the content root already has the main landmark from `SidebarInset`.
4. Add/keep a browser assertion that a global sidebar click only changes the active pane in split mode and normal Inertia navigation remains intact outside split mode. Run it before and after the extraction.

Exact command:

```sh
pnpm run build
pnpm exec playwright test tests/Browser/split-workspace.spec.ts -g 'sidebar navigation targets'
```

Expected output: build exits 0 and the targeted active-pane navigation test passes, with the inactive pane and global URL unchanged in split mode.

### 5. Review component boundaries and remove only extraction residue (2–5 minutes)
1. Review `resources/js/layouts/AppLayout.svelte`, `resources/js/layouts/app/AppSidebarLayout.svelte`, and `resources/js/components/workspace/WorkspacePane.svelte` for duplicated pane markup, duplicate state, pass-through props with no consumer, and event forwarding that can be removed without changing behavior.
2. Keep the shell's layer boundaries explicit: `AppSidebarLayout.svelte` composes shell elements; `AppLayout.svelte` owns app/workspace lifecycle; `WorkspacePane.svelte` owns one pane's UI; existing `AppSidebarHeader.svelte` owns the global header UI.
3. Run full focused coverage and frontend validation:

```sh
pnpm run build
pnpm exec playwright test tests/Browser/split-workspace.spec.ts
pnpm run types:check
pnpm exec vp check resources/js/layouts/AppLayout.svelte resources/js/layouts/app/AppSidebarLayout.svelte resources/js/components/workspace/WorkspacePane.svelte resources/js/components/AppSidebarHeader.svelte tests/Browser/split-workspace.spec.ts
git diff --check
```

Expected output: build succeeds; Playwright reports all split-workspace tests passed; Svelte check reports 0 errors and 0 warnings; targeted check reports no warnings/errors; `git diff --check` exits 0. `pnpm run check` may still report unrelated repository formatting issues; compare against the baseline and do not format unrelated files.

### 6. Record the finished refactor (2–5 minutes)
Append a dated entry to `docs/summary/YYYY-MM-DD.md` using the established template. List the extracted component and responsibilities, behavior preserved, tests and exact results, any baseline failures, and note that no routes or dependencies changed. Do not add this implementation record during plan-only work.

## Tests / validation
- Preserve the existing `tests/Browser/split-workspace.spec.ts` suite as the end-to-end behavior contract; extend it before the related extraction to cover the component’s user-visible contract.
- For actual behavior changes accidentally discovered during refactoring, use strict RED → GREEN: add one test, run it to verify the expected failure, implement the minimum fix, and rerun that test.
- For pure component extraction, existing behavior is expected to pass before and after. Do not create a false failing test just to satisfy a mechanical RED step; use a passing characterization test to demonstrate behavior preservation and explicitly note this distinction.
- Run the full commands in Task 5 after all component moves, and report each command’s actual result. Do not claim a browser test passed unless it ran against assets rebuilt from the latest source.
- Do not commit automatically. The repository instructions prohibit commits without explicit authorization; frequent-commit suggestions do not override that constraint.

## Risks, tradeoffs, and open questions
- “Page component” is scoped here to the authenticated app shell/workspace composition (`resources/js/layouts/AppLayout.svelte` and `resources/js/layouts/app/AppSidebarLayout.svelte`), based on the clarification that the body contains sidebar, topbar, and page content. If the request meant all pages under `resources/js/pages/`, that is a separate and much larger project.
- Splitting the state controller and view simultaneously can introduce prop/event churn and regress persistence/navigation. First extract one pane's presentation; keep state ownership central until a separate controller has a clearly reduced coupling and direct test contract.
- `AppContent` in sidebar mode renders `SidebarInset`, which is already a `<main>`. Avoid a second nested main landmark; use a named `role="region"` for subordinate workspace content.
- Existing browser tests run against `public/build` through `tests/Browser/serve.php`; always run `pnpm run build` after source changes before relying on browser outcomes.
- The working tree contains pre-existing unrelated modifications and untracked files. Preserve them; do not use blanket formatting, cleanup, staging, or reset commands.
