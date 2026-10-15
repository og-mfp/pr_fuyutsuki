# Popover

Displays rich content in a portal, triggered by a button.

Showcase: `/admin/ui/popover`. Source: [ui/components/Popover.svelte](../../resources/js/pages/ui/components/Popover.svelte).

[Official documentation](https://shadcn-svelte.com/docs/components/popover). Check the installed barrel for all exported parts.

```svelte
<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as Popover from '@/components/ui/popover';
</script>

<Popover.Root>
    <Popover.Trigger>
        {#snippet child({ props })}<Button variant="outline" {...props}>
                Open popover
            </Button>{/snippet}
    </Popover.Trigger><Popover.Content>
        <Popover.Header>
            <Popover.Title>Popover</Popover.Title><Popover.Description>
                More information here.
            </Popover.Description>
        </Popover.Header>
    </Popover.Content>
</Popover.Root>
```
