<script lang="ts">
    import * as ToggleGroup from '@/components/ui/toggle-group';

    let alignment = $state('left');
    let formatting = $state(['bold']);
</script>

<div class="flex flex-wrap items-start gap-5">
    <ToggleGroup.Root type="single" variant="outline" bind:value={alignment} aria-label="Alignment"><ToggleGroup.Item value="left">Left</ToggleGroup.Item><ToggleGroup.Item value="center">Center</ToggleGroup.Item><ToggleGroup.Item value="right">Right</ToggleGroup.Item></ToggleGroup.Root>
    <ToggleGroup.Root type="multiple" variant="outline" spacing={1} bind:value={formatting} aria-label="Formatting"><ToggleGroup.Item value="bold">Bold</ToggleGroup.Item><ToggleGroup.Item value="italic">Italic</ToggleGroup.Item></ToggleGroup.Root>
    <ToggleGroup.Root type="single" orientation="vertical" variant="outline"><ToggleGroup.Item value="top">Top</ToggleGroup.Item><ToggleGroup.Item value="bottom">Bottom</ToggleGroup.Item></ToggleGroup.Root>
    <ToggleGroup.Root type="single" size="sm" disabled aria-label="Disabled options"><ToggleGroup.Item value="one">One</ToggleGroup.Item><ToggleGroup.Item value="two">Two</ToggleGroup.Item></ToggleGroup.Root>
</div>
