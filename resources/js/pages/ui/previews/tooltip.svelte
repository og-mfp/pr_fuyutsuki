<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as Tooltip from '@/components/ui/tooltip';
</script>

<Tooltip.Provider><Tooltip.Root><Tooltip.Trigger>{#snippet child({ props })}<Button variant="outline" {...props}>Hover for tooltip</Button>{/snippet}</Tooltip.Trigger><Tooltip.Content>Helpful detail</Tooltip.Content></Tooltip.Root></Tooltip.Provider>
