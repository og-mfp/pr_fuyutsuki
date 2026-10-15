<script lang="ts">
    import * as Alert from '@/components/ui/alert';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Alert from '@/components/ui/alert';
<\x2fscript>

<div class="flex flex-col gap-4">
    <Alert.Root>
        <Alert.Title>Information</Alert.Title><Alert.Description>
            Your work is saved locally.
        </Alert.Description>
    </Alert.Root><Alert.Root variant="destructive">
        <Alert.Title>Unable to save</Alert.Title><Alert.Description>
            Check the highlighted fields before submitting again.
        </Alert.Description>
    </Alert.Root>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex flex-col gap-4">
        <Alert.Root>
            <Alert.Title>Information</Alert.Title><Alert.Description>
                Your work is saved locally.
            </Alert.Description>
        </Alert.Root><Alert.Root variant="destructive">
            <Alert.Title>Unable to save</Alert.Title><Alert.Description>
                Check the highlighted fields before submitting again.
            </Alert.Description>
        </Alert.Root>
    </div>
</Showcase>
