<script lang="ts">
    import { Progress } from '@/components/ui/progress';
</script>

<div class="flex max-w-md flex-col gap-4">
    <div class="flex flex-col gap-1"><span class="text-muted-foreground text-xs">25%</span><Progress value={25} /></div>
    <div class="flex flex-col gap-1"><span class="text-muted-foreground text-xs">65%</span><Progress value={65} /></div>
    <div class="flex flex-col gap-1"><span class="text-muted-foreground text-xs">Complete</span><Progress value={100} /></div>
</div>
