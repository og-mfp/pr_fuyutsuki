# Tabs

A set of layered sections of contentknown as tab panelsthat are displayed one at a time.

Showcase: `/admin/ui/tabs`. Source: [ui/components/Tabs.svelte](../../resources/js/pages/ui/components/Tabs.svelte).

[Official documentation](https://shadcn-svelte.com/docs/components/tabs). Check the installed barrel for all exported parts.

```svelte
<script lang="ts">
    import * as Tabs from '@/components/ui/tabs';
</script>

<Tabs.Root value="one" class="max-w-sm">
    <Tabs.List>
        <Tabs.Trigger value="one">First</Tabs.Trigger><Tabs.Trigger value="two">
            Second
        </Tabs.Trigger>
    </Tabs.List><Tabs.Content value="one">
        First tab content
    </Tabs.Content><Tabs.Content value="two">Second tab content</Tabs.Content>
</Tabs.Root>
```
