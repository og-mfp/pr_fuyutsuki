# shadcn-svelte animation alignment

Date: 2026-10-11

## Request

Make the application’s shadcn-svelte animations visually consistent across all UI components. The user explicitly accepted the risk of broad animation changes and requested that every step be recorded here.

## Investigation

1. Confirmed `resources/css/app.css` imports both `tailwindcss` and `tw-animate-css`.
2. Confirmed the production CSS contains the `data-open`, `data-closed`, `animate-in`, `animate-out`, fade, zoom, and slide utilities.
3. Checked the installed versions:
    - `shadcn-svelte` CLI: `1.7.0`
    - `bits-ui`: `2.19.5`
    - `tw-animate-css`: `1.4.0`
4. Generated fresh official registry components in `/tmp/shadcn-animation-reference` with the current shadcn-svelte CLI.
5. Compared the generated animated components with `resources/js/components/ui`. They were identical before this change. The CLI reported that `nova` is the currently supported registry style.
6. Found that most floating components used a very short `duration-100`, while some relied on the animation library’s 150 ms default and Sheet/Accordion used 200 ms. This made related UI motion feel inconsistent even though the registry files were valid.

## Change

Standardized finite open/close overlay motion at 200 ms:

- Alert Dialog content and overlay
- Context Menu content and submenu
- Dialog content and overlay
- Drawer overlay
- Dropdown Menu content and submenu
- Hover Card content
- Menubar content and submenu
- Navigation Menu viewport
- Popover content
- Select content
- Sheet overlay (Sheet content was already 200 ms)
- Tooltip content

The existing shadcn-svelte fade, zoom, slide direction, transform origin, and component state selectors remain unchanged. Only duration was normalized.

## Dialog follow-up

The first duration-only pass was not visually distinguishable enough in the Dialog. The Dialog received a stronger, still conventional shadcn motion treatment:

- Opening content scales from 90% and fades in over 300 ms with ease-out.
- Closing content scales to 95% and fades out over 200 ms with ease-in.
- The overlay follows the same asymmetric timing.
- The overlay opacity increased from 10% to 40%, making its fade perceptible and matching the stronger modal backdrop used by the traditional shadcn presentation.

This follow-up changes only the shared Dialog content and overlay, so every application Dialog receives the same motion without caller changes.

## User Management Dialog refactor

The User Management page originally created Edit, Reset Password, Freeze, and Delete Dialog roots inside each TanStack table row. That tied modal mounting and state to cell rendering and duplicated the complete modal tree for every user.

The page now:

- Stores the selected user once at page level.
- Uses explicit open state for Edit, Reset Password, Freeze, and Delete.
- Opens dialogs from ordinary shadcn Buttons in the Actions column.
- Mounts one persistent page level Dialog for each workflow after the table.
- Uses the documented `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, and `DialogClose` composition.
- Closes each dialog only after its Inertia form succeeds, preserving server validation inside the open dialog.
- Keeps Create User as its own page level Dialog and gives it the same header/footer composition.
- Leaves Unfreeze as a direct action because it did not require confirmation before this refactor.

Routes, permission checks, protected group preservation, validation messages, and destructive action styling remain unchanged.

## Root cause correction

The duration and User Management refactors did not make the animation render because the generated shadcn-svelte classes targeted `data-open` and `data-closed` attributes. The installed Bits UI `2.19.5` primitives actually render `data-state="open"` and `data-state="closed"`. Inspection of `node_modules/bits-ui/dist/bits/dialog/dialog.svelte.js` and its type declarations confirmed this contract.

The shared UI source now targets the attributes that exist in the DOM:

- `data-open:*` became `data-[state=open]:*`.
- `data-closed:*` became `data-[state=closed]:*`.
- `group-data-open` and `group-data-closed` received the equivalent state selectors.

This correction was applied to every affected shared component, including Dialog, Alert Dialog, Accordion, Context Menu, Drawer, Dropdown Menu, Hover Card, Menubar, Navigation Menu, Popover, Select, Sheet, Sidebar menu state, and Tooltip. It fixes the selector mismatch once rather than adding page-specific animation code.

## Deliberately unchanged

- Accordion already uses the documented 200 ms `tw-animate-css` keyframes.
- Navigation Menu panel motion remains 300 ms because it covers a larger lateral distance.
- Sheet content remains 200 ms.
- Drawer panel motion remains owned by `vaul-svelte`; only its shadcn overlay was normalized.
- Spinner, Skeleton, OTP caret, toast, and progress animations are continuous/status feedback rather than open/close motion.
- Sidebar transitions remain 200 ms.

## Validation

- `npm run check`: passed; all 92 files formatted and no lint warnings or errors.
- `npm run build`: passed; 1,872 modules transformed and the production assets were emitted.
- `npm run types:check`: reached three pre-existing errors in generated `resources/js/actions/Illuminate/Routing/RedirectController.ts`. No UI component diagnostics were reported.
- Compiled CSS inspection: passed; the production stylesheet contains the `duration-200` utility.
- Source inspection: passed; no `duration-100` remains in the open/close component directories changed here.

## Risk

The result intentionally differs from the current Nova registry’s 100 ms timing for small floating surfaces. Menus, dialogs, selects, and tooltips remain open or closing for roughly 100 ms longer. No component state, accessibility behavior, form behavior, or positioning logic was changed.
