<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Navigation Menu", href: "/admin/ui/navigation-menu" }] };
</script>

<script lang="ts">
    import * as NavigationMenu from '@/components/ui/navigation-menu';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as NavigationMenu from '@/components/ui/navigation-menu';
<\x2fscript>

<NavigationMenu.Root>
    <NavigationMenu.List>
        <NavigationMenu.Item>
            <NavigationMenu.Link href="/admin/ui">
                Components
            </NavigationMenu.Link>
        </NavigationMenu.Item>
    </NavigationMenu.List>
</NavigationMenu.Root>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <NavigationMenu.Root>
        <NavigationMenu.List>
            <NavigationMenu.Item>
                <NavigationMenu.Link href="/admin/ui">
                    Components
                </NavigationMenu.Link>
            </NavigationMenu.Item>
        </NavigationMenu.List>
    </NavigationMenu.Root>
</Showcase>
