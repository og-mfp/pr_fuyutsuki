<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as HoverCard from '@/components/ui/hover-card';
</script>

<HoverCard.Root><HoverCard.Trigger>{#snippet child({ props })}<Button variant="link" {...props}>Hover for details</Button>{/snippet}</HoverCard.Trigger><HoverCard.Content>More information appears on hover.</HoverCard.Content></HoverCard.Root>
