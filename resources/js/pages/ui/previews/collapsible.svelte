<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as Collapsible from '@/components/ui/collapsible';
</script>

<Collapsible.Root class="flex max-w-sm flex-col gap-3"><Collapsible.Trigger>{#snippet child({ props })}<Button variant="outline" {...props}>Show details</Button>{/snippet}</Collapsible.Trigger><Collapsible.Content>These details can be expanded and collapsed.</Collapsible.Content></Collapsible.Root>
