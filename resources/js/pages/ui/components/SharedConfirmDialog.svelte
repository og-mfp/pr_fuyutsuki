<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Shared Confirm Dialog", href: "/admin/ui/shared-confirm-dialog" }] };
</script>

<script lang="ts">
    import ConfirmDialog from '@/components/shared/ConfirmDialog.svelte';
    import { Button } from '@/components/ui/button';
    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    let open = $state(false);
    let count = $state(0);
    const usage = `<script lang="ts">
    import ConfirmDialog from '@/components/shared/ConfirmDialog.svelte';
    let open = $state(false);
    async function confirm() { /* submit an authorized action */ }
<\x2fscript>

<ConfirmDialog title="Delete item?" description="This cannot be undone." variant="destructive" confirmLabel="Delete" bind:open onConfirm={confirm} />`;
    async function confirm() {
        await new Promise((resolve) => setTimeout(resolve, 500));
        count += 1;
    }
</script>

<Showcase {component} {usage} accessibility="The alert dialog traps focus and restores it on close. Cancellation never invokes the callback; the confirm button is disabled while the callback runs. Use compound AlertDialog for form dialogs.">
    <Button onclick={() => open = true}>Open confirmation</Button>
    <ConfirmDialog title="Delete example?" description="Confirm the demo action." variant="destructive" confirmLabel="Delete" bind:open onConfirm={confirm} />
    <p role="status">Confirmations: {count}</p>
</Showcase>
