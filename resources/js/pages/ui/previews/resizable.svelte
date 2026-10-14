<script lang="ts">
    import * as Resizable from '@/components/ui/resizable';
</script>

<Resizable.PaneGroup direction="horizontal" class="min-h-32 max-w-md rounded-lg border"><Resizable.Pane defaultSize={50}><div class="p-4">Left</div></Resizable.Pane><Resizable.Handle withHandle /><Resizable.Pane defaultSize={50}><div class="p-4">Right</div></Resizable.Pane></Resizable.PaneGroup>
