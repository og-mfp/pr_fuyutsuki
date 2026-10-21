<script lang="ts">
    import { Button } from '@/components/ui/button';

    let { table, pageIndex }: { table: {
        getRowCount: () => number;
        getPageCount: () => number;
        getCanPreviousPage: () => boolean;
        getCanNextPage: () => boolean;
        previousPage: () => void;
        nextPage: () => void;
    }; pageIndex: number } = $props();
</script>

<div class="flex flex-wrap items-center justify-between gap-3 text-sm">
    <p>{table.getRowCount()} rows · Page {pageIndex + 1} of {Math.max(1, table.getPageCount())}</p>
    <div class="flex gap-2">
        <Button variant="outline" size="sm" disabled={!table.getCanPreviousPage()} onclick={() => table.previousPage()}>Previous</Button>
        <Button variant="outline" size="sm" disabled={!table.getCanNextPage()} onclick={() => table.nextPage()}>Next</Button>
    </div>
</div>
