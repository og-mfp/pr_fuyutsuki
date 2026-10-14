<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as Popover from '@/components/ui/popover';
</script>

<Popover.Root><Popover.Trigger>{#snippet child({ props })}<Button variant="outline" {...props}>Open popover</Button>{/snippet}</Popover.Trigger><Popover.Content><Popover.Header><Popover.Title>Popover</Popover.Title><Popover.Description>More information here.</Popover.Description></Popover.Header></Popover.Content></Popover.Root>
