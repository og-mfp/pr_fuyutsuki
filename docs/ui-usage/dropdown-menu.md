# Dropdown menu

Use a dropdown menu for a list of actions. Import from `@/components/ui/dropdown-menu`.

```svelte
<script lang="ts">
    import { Button } from '@/components/ui/button';
    import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
</script>

<DropdownMenu>
    <DropdownMenuTrigger>
        {#snippet child({ props })}<Button variant="outline" {...props}>Actions</Button>{/snippet}
    </DropdownMenuTrigger>
    <DropdownMenuContent>
        <DropdownMenuLabel>Project</DropdownMenuLabel>
        <DropdownMenuItem onclick={() => console.log('Edit')}>Edit</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
    </DropdownMenuContent>
</DropdownMenu>
```

- `DropdownMenu` supports `bind:open`. Forward the trigger's `child` props to an existing button or link.
- For choices, use `DropdownMenuCheckboxItem` with `bind:checked`, or `DropdownMenuRadioGroup` with `DropdownMenuRadioItem` and a bound value. `DropdownMenuCheckboxGroup` is also available.
- For nesting, use `DropdownMenuSub`, `DropdownMenuSubTrigger`, and `DropdownMenuSubContent`. Grouping and decoration parts are `DropdownMenuGroup`, `DropdownMenuGroupHeading`, `DropdownMenuShortcut`, and `DropdownMenuPortal`.
- Exports: all parts named above, plus `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuLabel`, `DropdownMenuSeparator`, and short part aliases. See `resources/js/components/UserMenuContent.svelte` for a project example.
