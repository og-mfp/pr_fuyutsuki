# Icons

The app uses [Lucide](https://lucide.dev/) through the `@lucide/svelte` package (`1.72.0` in the current lockfile). UI components use these same Lucide icons.

## Import an icon

Import only the icon a component needs, using its kebab-case name from the icons subpath:

```svelte
<script lang="ts">
    import SearchIcon from '@lucide/svelte/icons/search';
</script>

<SearchIcon class="size-4" aria-hidden="true" />
```

Use a Tailwind size class such as `size-4` or `size-5`; the icon inherits its color from `currentColor`, so set color on the icon or its parent with a text color class.

## Accessibility

- Mark decorative icons `aria-hidden="true"` so assistive technology skips them.
- For an icon-only button or link, put an accessible name on the interactive element, such as `aria-label="Search"`.
- Keep visible text for controls with a text label; the icon should not replace the label.

## Browse icons used by the app

Open **Admin → UI Catalog → Icon Library** (`/admin/ui/icon-library`) to search the distinct icons currently imported in `resources/js`. This page lists app usage; it is not a catalog of every icon available in Lucide. The list is maintained in `resources/js/components/features/ui/IconBrowser.svelte`.

When adding or removing an app icon import, update that catalog list if the set of distinct icons used by the app changes.

## Project convention

Prefer direct imports from `@lucide/svelte/icons/{name}` over importing the root package. The existing `SaveIcon` import from the root package is a legacy exception; new imports should use the direct icons path when available.
