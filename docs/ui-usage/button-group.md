# Button Group

A container that groups related buttons together with consistent styling.

Showcase: `/admin/ui/button-group`. Source: [ui/components/ButtonGroup.svelte](../../resources/js/pages/ui/components/ButtonGroup.svelte).

[Official documentation](https://shadcn-svelte.com/docs/components/button-group). Check the installed barrel for all exported parts.

```svelte
<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as ButtonGroup from '@/components/ui/button-group';
</script>

<div class="flex flex-wrap items-start gap-6">
    <ButtonGroup.Root>
        <Button variant="outline">Left</Button><Button variant="outline">
            Center
        </Button><Button variant="outline">Right</Button>
    </ButtonGroup.Root>
    <ButtonGroup.Root orientation="vertical">
        <Button variant="outline">Top</Button><Button variant="outline">
            Middle
        </Button><Button variant="outline">Bottom</Button>
    </ButtonGroup.Root>
</div>
```
