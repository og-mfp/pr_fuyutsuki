<script lang="ts">
    let { data }: { data: unknown } = $props();
    const sample = $derived(
        typeof data === 'object' && data !== null &&
            'completed' in data && typeof data.completed === 'number' &&
            'pending' in data && typeof data.pending === 'number'
            ? { completed: data.completed, pending: data.pending }
            : null,
    );
</script>

<p class="text-muted-foreground text-sm">Sample values only, not real business information.</p>
{#if sample}
    <dl class="grid grid-cols-2 gap-4">
        <div><dt>Completed</dt><dd class="text-2xl font-semibold">{sample.completed}</dd></div>
        <div><dt>Pending</dt><dd class="text-2xl font-semibold">{sample.pending}</dd></div>
    </dl>
    <div role="img" aria-label={`Demo overview graph: ${sample.completed} completed, ${sample.pending} pending`} class="space-y-2">
        <div class="flex items-center gap-2"><span class="w-20 shrink-0 text-sm">Completed</span><div class="min-w-0 flex-1"><div class="h-4 rounded bg-primary" style:width={`${Math.max(0, sample.completed) / Math.max(1, sample.completed, sample.pending) * 100}%`}></div></div></div>
        <div class="flex items-center gap-2"><span class="w-20 shrink-0 text-sm">Pending</span><div class="min-w-0 flex-1"><div class="h-4 rounded bg-muted-foreground" style:width={`${Math.max(0, sample.pending) / Math.max(1, sample.completed, sample.pending) * 100}%`}></div></div></div>
    </div>
{:else}
    <p class="text-muted-foreground">Save the dashboard to load the sample data.</p>
{/if}
