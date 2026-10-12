# Tabs

Switch among related panels. Import from `@/components/ui/tabs`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/tabs';
</script>

<UI.Root value="account">
    <UI.List aria-label="Settings sections">
        <UI.Trigger value="account">Account</UI.Trigger>
        <UI.Trigger value="security">Security</UI.Trigger>
    </UI.List>
    <UI.Content value="account">Account settings</UI.Content>
    <UI.Content value="security">Security settings</UI.Content>
</UI.Root>
```

The root `value` is bindable for controlled tabs. `tabsListVariants` and `TabsListVariant` style the list.

Named exports: `Tabs`, `TabsContent`, `TabsList`, `TabsTrigger`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/tabs/index.ts).

[Official Tabs guide](https://www.shadcn-svelte.com/docs/components/tabs).
