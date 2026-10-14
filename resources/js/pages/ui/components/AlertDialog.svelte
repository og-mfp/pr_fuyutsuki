<script lang="ts">
    import * as AlertDialog from '@/components/ui/alert-dialog';
    import { Button } from '@/components/ui/button';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as AlertDialog from '@/components/ui/alert-dialog';
    import { Button } from '@/components/ui/button';
<\x2fscript>

<AlertDialog.Root>
    <AlertDialog.Trigger>
        {#snippet child({ props })}<Button variant="outline" {...props}>
                Open alert dialog
            </Button>{/snippet}
    </AlertDialog.Trigger>
    <AlertDialog.Content>
        <AlertDialog.Header>
            <AlertDialog.Title>
                Continue?
            </AlertDialog.Title><AlertDialog.Description>
                This is an alert dialog.
            </AlertDialog.Description>
        </AlertDialog.Header><AlertDialog.Footer>
            <AlertDialog.Cancel>Cancel</AlertDialog.Cancel><AlertDialog.Action>
                Continue
            </AlertDialog.Action>
        </AlertDialog.Footer>
    </AlertDialog.Content>
</AlertDialog.Root>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Open with Enter, review the named prompt, then cancel or confirm. Focus remains inside until dismissed."
>
    <AlertDialog.Root>
        <AlertDialog.Trigger>
            {#snippet child({ props })}<Button variant="outline" {...props}>
                    Open alert dialog
                </Button>{/snippet}
        </AlertDialog.Trigger>
        <AlertDialog.Content>
            <AlertDialog.Header>
                <AlertDialog.Title>
                    Continue?
                </AlertDialog.Title><AlertDialog.Description>
                    This is an alert dialog.
                </AlertDialog.Description>
            </AlertDialog.Header><AlertDialog.Footer>
                <AlertDialog.Cancel>
                    Cancel
                </AlertDialog.Cancel><AlertDialog.Action>
                    Continue
                </AlertDialog.Action>
            </AlertDialog.Footer>
        </AlertDialog.Content>
    </AlertDialog.Root>
</Showcase>
