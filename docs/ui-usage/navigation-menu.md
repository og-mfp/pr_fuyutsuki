# Navigation Menu

A collection of links for navigating websites.

Showcase: `/admin/ui/navigation-menu`. Source: [ui/components/NavigationMenu.svelte](../../resources/js/pages/ui/components/NavigationMenu.svelte).

[Official documentation](https://shadcn-svelte.com/docs/components/navigation-menu). Check the installed barrel for all exported parts.

```svelte
<script lang="ts">
    import * as NavigationMenu from '@/components/ui/navigation-menu';
</script>

<NavigationMenu.Root>
    <NavigationMenu.List>
        <NavigationMenu.Item>
            <NavigationMenu.Link href="/admin/ui">
                Components
            </NavigationMenu.Link>
        </NavigationMenu.Item>
    </NavigationMenu.List>
</NavigationMenu.Root>
```
