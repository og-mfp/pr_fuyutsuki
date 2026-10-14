<script lang="ts">
    import * as ScrollArea from '@/components/ui/scroll-area';
</script>

<ScrollArea.Root class="h-32 max-w-sm rounded-lg border p-3"><div class="flex flex-col gap-3">{#each [1, 2, 3, 4, 5, 6] as number}<p>Scrollable item {number}</p>{/each}</div></ScrollArea.Root>
