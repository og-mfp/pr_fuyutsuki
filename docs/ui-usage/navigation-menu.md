# Navigation menu

Use the navigation menu for top-level site navigation. Import from `@/components/ui/navigation-menu`. The root export is named `NavigationMenuRoot`.

```svelte
<script lang="ts">
    import { NavigationMenuRoot, NavigationMenuList, NavigationMenuItem, NavigationMenuLink, NavigationMenuTrigger, NavigationMenuContent } from '@/components/ui/navigation-menu';
</script>

<NavigationMenuRoot>
    <NavigationMenuList>
        <NavigationMenuItem>
            <NavigationMenuLink href="/projects">Projects</NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
            <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
            <NavigationMenuContent>
                <NavigationMenuLink href="/help">Help</NavigationMenuLink>
            </NavigationMenuContent>
        </NavigationMenuItem>
    </NavigationMenuList>
</NavigationMenuRoot>
```

- The root renders `NavigationMenuViewport` by default; use `viewport={false}` for content positioned without it. `NavigationMenuIndicator` is available for a custom indicator.
- Use the existing app sidebar for application navigation. For Inertia links, follow the component's `child` snippet pattern instead of using a plain `href` when client-side navigation matters.
- Exports: `NavigationMenuRoot`, `NavigationMenuList`, `NavigationMenuItem`, `NavigationMenuLink`, `NavigationMenuTrigger`, `NavigationMenuContent`, `NavigationMenuViewport`, `NavigationMenuIndicator`, plus short part aliases.
