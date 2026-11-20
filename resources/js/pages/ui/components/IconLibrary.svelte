<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Icon Library", href: "/admin/ui/icon-library" }] };
</script>

<script lang="ts">
    import IconBrowser from '@/components/features/ui/IconBrowser.svelte';
    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';

    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import SearchIcon from '@lucide/svelte/icons/search';
<\x2fscript>

<SearchIcon aria-hidden="true" class="size-5" />`;
</script>

<Showcase {component} {usage} accessibility="Search icon names with the keyboard. Decorative icons are hidden from screen readers.">
    <IconBrowser />
</Showcase>
