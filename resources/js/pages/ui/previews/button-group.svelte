<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as ButtonGroup from '@/components/ui/button-group';
</script>

<div class="flex flex-wrap items-start gap-6">
    <ButtonGroup.Root><Button variant="outline">Left</Button><Button variant="outline">Center</Button><Button variant="outline">Right</Button></ButtonGroup.Root>
    <ButtonGroup.Root orientation="vertical"><Button variant="outline">Top</Button><Button variant="outline">Middle</Button><Button variant="outline">Bottom</Button></ButtonGroup.Root>
</div>
