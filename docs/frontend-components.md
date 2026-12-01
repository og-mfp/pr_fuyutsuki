# Frontend components

Fuyutsuki uses Laravel 13, Fortify, Inertia 3, Svelte 5, TypeScript and Tailwind CSS 4. Authentication, authorization, forms, validation and data ownership remain in Laravel. This is not a SvelteKit application.

## Reference and ownership

The application shell and default theme were compared with [Laravel's Svelte starter kit at 76d6cf4](https://github.com/laravel/svelte-starter-kit/tree/76d6cf46b6cc7236121a75b9e4f1bea8809cb490). The current official shadcn-svelte `nova` registry supplies one component foundation, generated with CLI 1.7.0. The starter reference's older `asChild` wrappers are not copied over modern Bits UI interactions.

- `resources/js/components/ui/`: official multi-file shadcn-svelte primitives and the reviewed compatibility adjustments below.
- `resources/js/components/shared/`: reusable application behavior, including the typed TanStack DataTable.
- `resources/js/components/features/`: feature-specific composition, including the catalog's shared framing.
- `resources/js/pages/ui/components/`: complete, independent showcase pages with local state and usage examples.
- `resources/js/lib/ui-catalog.json`: the explicit route/navigation allowlist. PHP sends this manifest to the catalog index and passes the selected entry to each page.

The `@/` alias resolves to `resources/js/`. Tailwind 4 uses `resources/css/app.css`; `components.json` intentionally has no Tailwind JavaScript config path. The Laravel theme, Instrument Sans font setup, Inertia layout selection and Wayfinder integration remain in place.

## Install and update

Use npm and the [official CLI](https://shadcn-svelte.com/docs/cli):

```bash
npx shadcn-svelte@latest add accordion
```

Check the CLI version and help before updates. The verified CLI 1.7.0 uses `add`, not an `update` command. For existing components, first generate the requested categories in a temporary project with matching aliases and style, compare the source, then apply the reviewed changes. Do not blindly overwrite `--all`: it includes Form, which requires Formsnap and SvelteKit Superforms. Existing Laravel forms use Inertia `Form` with `Field` instead.

The snapshot contains 60 compatible installed categories plus dedicated Data Table, Combobox, Date Picker and Typography composition pages. See [the inventory](ui-usage/README.md) and [the original audit](ui-restoration-audit.md). Bubble, Message and Message Scroller are now installed, not merely documented. No SvelteKit package is installed.

## APIs that must remain intact

Import single controls by name (`Button`, `Input`, `Checkbox`); import compound components as namespaces (`Dialog.Root`, `Dialog.Content`). Preserve the registry barrels and internal multi-file composition.

Use `child({ props })` for trigger composition and forward all `props`, including refs, keyboard handlers and ARIA attributes. Use `bind:open`, `bind:value` and `bind:checked` as documented. Dialogs, drawers and sheets require titles. Select and menu items belong inside their appropriate groups.

The custom `static` dialog prop was removed. Protected administration forms use the supported `escapeKeydownBehavior="ignore"` and `interactOutsideBehavior="ignore"`; provide an explicit close control. Ordinary dialogs keep Escape, outside-dismissal and focus restoration.

Button and Alert use official variants. Custom `warning`, `danger`, `success` and `info` primitive variants were removed; use the official `destructive` variant and toast status functions. Input uses native input attributes, not custom visual size/color props.

DataTable imports from `@/components/shared/DataTable.svelte`. It retains its generic TanStack v9 table contract, header/cell snippets, sorting, filtering, visibility and pagination. The underlying markup uses official Table primitives. Do not move application table behavior back into `ui/`.

## Reusable image editor

`@/components/shared/ImageEditor.svelte` is a client-side image selection and editing composition. It imports the standalone cropper from `@we-are-singular/svelte-chop-chop`, not the package's full editor or its optional plugins. Import it only in pages or feature components that need image editing.

```svelte
<script lang="ts">
    import ImageEditor from '@/components/shared/ImageEditor.svelte';

    async function saveImage(blob: Blob) {
        // Send the blob to the feature's existing upload endpoint or stage it in its form.
    }
</script>

<ImageEditor
    onSave={saveImage}
    aspectRatio={1}
    maxFileSize={2 * 1024 * 1024}
    maxOutputWidth={512}
    outputFormat="image/webp"
    enable={{ crop: true, rotate: true, size: false }}
/>
```

| Prop             | Type / default                                                                  | Behavior                                                                                                                                                                 |
| ---------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `onSave`         | `(blob: Blob) => void \| Promise<void>`; required                               | Receives the edited image. Reject or throw to display an error and keep the editor open. The caller owns upload, form staging and any enclosing dialog.                  |
| `enable`         | `{ crop?: boolean; rotate?: boolean; size?: boolean }`; each defaults to `true` | Set individual options to `false` to hide and disable them. Disabling crop exports the entire image; it does not bypass image encoding.                                  |
| `aspectRatio`    | `number \| null`; `null`                                                        | Constrains the crop width-to-height ratio; for example, `1` is square. It has no effect when cropping is disabled.                                                       |
| `maxFileSize`    | `number`; no limit                                                              | Maximum selected source file size in bytes.                                                                                                                              |
| `maxOutputWidth` | `number`; no limit                                                              | Despite its name, bounds both output width and height in pixels, preserving aspect ratio and never upscaling. This limit also applies when the size control is disabled. |
| `outputFormat`   | `'image/png' \| 'image/jpeg' \| 'image/webp'`; `'image/png'`                    | Output Blob MIME type. JPEG and WebP use quality `0.9`. Unsupported browser encoders produce an error.                                                                   |

The user selects a JPEG, PNG or WebP image, crops it, rotates in 90-degree increments and optionally sets a maximum output width. The selected width is an upper bound, not an exact resize: smaller crops are not enlarged. Rotation resets the crop selection. Cancel clears the current selection; it does not close the caller's dialog. A failed or oversized replacement does not retain the previous selection.

Browser-side file selection and size checks are convenience checks, not security boundaries. Each upload feature must enforce its own allowed formats, dimensions and size in Laravel; see [upload validation](uploads.md). Name any constructed `File` consistently with the returned Blob's MIME type. The cropper currently has an upstream accessibility limitation: resize handles report a fixed `aria-valuenow` instead of the current selection size. Test keyboard and screen-reader behavior when using this component.

The profile avatar editor wraps this component with a square crop and 2 MiB source limit, then exports a 512 × 512 WebP for the existing avatar endpoint. In administration, logo and authentication-panel images can be edited and staged as PNG before the configuration form is saved; choosing an unedited file remains available. The favicon retains its separate PNG/ICO upload path and is not passed through this editor.

## Icons

See the [icon usage guide](icons.md) for import, accessibility and catalog conventions. Import an icon directly by its kebab-case name from `@lucide/svelte/icons/`, for example:

```svelte
<script lang="ts">
    import SearchIcon from '@lucide/svelte/icons/search';
</script>

<SearchIcon class="size-4" aria-hidden="true" />
```

Import only icons used by the page so unrelated icons stay out of its bundle. Give decorative icons `aria-hidden="true"`; give icon-only controls an accessible name on the control. Browse a selection of app icons at `/admin/ui/icon-library`.

## Reviewed registry differences

The installed Bits UI 2 release emits `data-state` and `data-orientation` attributes. Keep the existing selector corrections for overlay transitions, switch state, separators, sliders, tabs (orientation and selected state) and toggle groups until upstream registry output matches those attributes. Keep the sidebar's presence-only `data-active` correction so inactive entries are not highlighted, and disable pointer events on hidden collapsed group labels so they do not block menu buttons. Type-only corrections in Chart and Toggle preserve type checking; they do not change interactions.

Calendar month/year controls, Button, Alert, Input, Input Group and Sonner have been restored from the official snapshot. Dialog content is official with the same Bits UI state-selector correction. Application layouts pass the existing theme's resolved appearance into Sonner; do not initialize a second global theme manager.

Dialog and Alert Dialog content constrain height to the dynamic viewport and scroll overflowing content; Alert Dialog also retains a narrow-screen gutter. Sheet content caps height to the dynamic viewport and scrolls tall panels. Callers can still override these layout defaults through `class`. These are intentional viewport-safety additions to the registry, preserving Bits UI presence, refs, focus and dismissal behavior.

Button caps its width to its parent, wraps long labels, and lets text-sized buttons grow beyond their minimum height.

## Add a showcase

1. Install the compatible primitive and read its official API documentation.
2. Create `resources/js/pages/ui/components/Example.svelte`. Keep the actual examples and their state in this file. The shared `Showcase` component may provide the heading, documentation link and source block only.
3. Add a unique `slug`, `name`, `description`, `category` and exact `page` (for example `ui/components/Example`) to `resources/js/lib/ui-catalog.json`.
4. Laravel's `/admin/ui/{component}` route looks up that exact entry and renders its page. Unknown slugs return 404. `/ui` links redirect only after the same admin authorization checks.
5. Add representative interaction assertions to the browser tests when the category introduces a new interaction pattern.

Use the existing admin application layout. Never add dynamic preview imports or build a filesystem path from a URL parameter. The route/index/page coverage tests enforce the manifest contract.

## Verify

```bash
npm ci
php artisan wayfinder:generate --with-form
npm run types:check
npm run check
npm run build
php artisan route:list
php artisan test
npx playwright install chromium
npm run test:ui
```

The production build uses the existing Bunny font integration and may need network access. Browser tests use the built assets and start their own server on port 8765, with a new temporary SQLite database and storage directory. They never migrate or seed the configured application database. Temporary test directories remain under the OS temporary directory for diagnosis.

Browser coverage includes every catalog page, search, dark appearance persistence, mobile navigation, dialog focus trapping/restoration, keyboard menus/selects, checkbox submission, table controls and existing application pages. Also review labels, reduced motion, contrast and screen-reader output when changing interactions; automated smoke tests are not a full accessibility audit.
