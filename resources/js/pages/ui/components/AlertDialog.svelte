<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Alert Dialog", href: "/admin/ui/alert-dialog" }] };
</script>

<script lang="ts">
    import BluetoothIcon from '@lucide/svelte/icons/bluetooth';
    import CircleHelpIcon from '@lucide/svelte/icons/circle-help';
    import Trash2Icon from '@lucide/svelte/icons/trash-2';
    import * as AlertDialog from '@/components/ui/alert-dialog';
    import { Button } from '@/components/ui/button';
    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';

    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import BluetoothIcon from '@lucide/svelte/icons/bluetooth';
    import CircleHelpIcon from '@lucide/svelte/icons/circle-help';
    import Trash2Icon from '@lucide/svelte/icons/trash-2';
    import * as AlertDialog from '@/components/ui/alert-dialog';
    import { Button } from '@/components/ui/button';
<\x2fscript>

<!-- Basic -->
<AlertDialog.Root>
    <AlertDialog.Trigger>
        {#snippet child({ props })}<Button variant="outline" {...props}>Basic</Button>{/snippet}
    </AlertDialog.Trigger>
    <AlertDialog.Content>
        <AlertDialog.Header>
            <AlertDialog.Title>Continue?</AlertDialog.Title>
            <AlertDialog.Description>Review this action before continuing.</AlertDialog.Description>
        </AlertDialog.Header>
        <AlertDialog.Footer>
            <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
            <AlertDialog.Action>Continue</AlertDialog.Action>
        </AlertDialog.Footer>
    </AlertDialog.Content>
</AlertDialog.Root>

<!-- Small -->
<AlertDialog.Root>
    <AlertDialog.Trigger>
        {#snippet child({ props })}<Button variant="outline" {...props}>Small</Button>{/snippet}
    </AlertDialog.Trigger>
    <AlertDialog.Content size="sm">
        <AlertDialog.Header>
            <AlertDialog.Title>Allow connection?</AlertDialog.Title>
            <AlertDialog.Description>Allow this accessory to connect?</AlertDialog.Description>
        </AlertDialog.Header>
        <AlertDialog.Footer>
            <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
            <AlertDialog.Action>Allow</AlertDialog.Action>
        </AlertDialog.Footer>
    </AlertDialog.Content>
</AlertDialog.Root>

<!-- Media slot contains icon only; title and description remain separate. -->
<AlertDialog.Root>
    <AlertDialog.Trigger>
        {#snippet child({ props })}<Button variant="outline" {...props}>Media</Button>{/snippet}
    </AlertDialog.Trigger>
    <AlertDialog.Content>
        <AlertDialog.Header>
            <AlertDialog.Media><CircleHelpIcon aria-hidden="true" /></AlertDialog.Media>
            <AlertDialog.Title>Share this project?</AlertDialog.Title>
            <AlertDialog.Description>People with the link can view this project.</AlertDialog.Description>
        </AlertDialog.Header>
        <AlertDialog.Footer>
            <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
            <AlertDialog.Action>Share</AlertDialog.Action>
        </AlertDialog.Footer>
    </AlertDialog.Content>
</AlertDialog.Root>

<!-- Small with media -->
<AlertDialog.Root>
    <AlertDialog.Trigger>
        {#snippet child({ props })}<Button variant="outline" {...props}>Small with media</Button>{/snippet}
    </AlertDialog.Trigger>
    <AlertDialog.Content size="sm">
        <AlertDialog.Header>
            <AlertDialog.Media><BluetoothIcon aria-hidden="true" /></AlertDialog.Media>
            <AlertDialog.Title>Allow Bluetooth?</AlertDialog.Title>
            <AlertDialog.Description>Connect this accessory to your device.</AlertDialog.Description>
        </AlertDialog.Header>
        <AlertDialog.Footer>
            <AlertDialog.Cancel>Don't allow</AlertDialog.Cancel>
            <AlertDialog.Action>Allow</AlertDialog.Action>
        </AlertDialog.Footer>
    </AlertDialog.Content>
</AlertDialog.Root>

<!-- Destructive action uses destructive button variants. -->
<AlertDialog.Root>
    <AlertDialog.Trigger>
        {#snippet child({ props })}<Button variant="destructive" {...props}>Delete chat</Button>{/snippet}
    </AlertDialog.Trigger>
    <AlertDialog.Content size="sm">
        <AlertDialog.Header>
            <AlertDialog.Media class="bg-destructive/10 text-destructive dark:bg-destructive/20">
                <Trash2Icon aria-hidden="true" />
            </AlertDialog.Media>
            <AlertDialog.Title>Delete chat?</AlertDialog.Title>
            <AlertDialog.Description>This example only closes the dialog; it does not delete data.</AlertDialog.Description>
        </AlertDialog.Header>
        <AlertDialog.Footer>
            <AlertDialog.Cancel variant="outline">Cancel</AlertDialog.Cancel>
            <AlertDialog.Action variant="destructive">Delete</AlertDialog.Action>
        </AlertDialog.Footer>
    </AlertDialog.Content>
</AlertDialog.Root>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Every dialog has a title and description. Enter opens, Escape dismisses, and focus stays within the dialog."
>
    <div class="flex flex-wrap gap-3">
        <AlertDialog.Root>
            <AlertDialog.Trigger>
                {#snippet child({ props })}<Button variant="outline" {...props}>Basic</Button>{/snippet}
            </AlertDialog.Trigger>
            <AlertDialog.Content>
                <AlertDialog.Header>
                    <AlertDialog.Title>Continue?</AlertDialog.Title>
                    <AlertDialog.Description>Review this action before continuing.</AlertDialog.Description>
                </AlertDialog.Header>
                <AlertDialog.Footer>
                    <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                    <AlertDialog.Action>Continue</AlertDialog.Action>
                </AlertDialog.Footer>
            </AlertDialog.Content>
        </AlertDialog.Root>
        <AlertDialog.Root>
            <AlertDialog.Trigger>
                {#snippet child({ props })}<Button variant="outline" {...props}>Small</Button>{/snippet}
            </AlertDialog.Trigger>
            <AlertDialog.Content size="sm">
                <AlertDialog.Header>
                    <AlertDialog.Title>Allow connection?</AlertDialog.Title>
                    <AlertDialog.Description>Allow this accessory to connect?</AlertDialog.Description>
                </AlertDialog.Header>
                <AlertDialog.Footer>
                    <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                    <AlertDialog.Action>Allow</AlertDialog.Action>
                </AlertDialog.Footer>
            </AlertDialog.Content>
        </AlertDialog.Root>
        <AlertDialog.Root>
            <AlertDialog.Trigger>
                {#snippet child({ props })}<Button variant="outline" {...props}>Media</Button>{/snippet}
            </AlertDialog.Trigger>
            <AlertDialog.Content>
                <AlertDialog.Header>
                    <AlertDialog.Media><CircleHelpIcon aria-hidden="true" /></AlertDialog.Media>
                    <AlertDialog.Title>Share this project?</AlertDialog.Title>
                    <AlertDialog.Description>People with the link can view this project.</AlertDialog.Description>
                </AlertDialog.Header>
                <AlertDialog.Footer>
                    <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                    <AlertDialog.Action>Share</AlertDialog.Action>
                </AlertDialog.Footer>
            </AlertDialog.Content>
        </AlertDialog.Root>
        <AlertDialog.Root>
            <AlertDialog.Trigger>
                {#snippet child({ props })}<Button variant="outline" {...props}>Small with media</Button>{/snippet}
            </AlertDialog.Trigger>
            <AlertDialog.Content size="sm">
                <AlertDialog.Header>
                    <AlertDialog.Media><BluetoothIcon aria-hidden="true" /></AlertDialog.Media>
                    <AlertDialog.Title>Allow Bluetooth?</AlertDialog.Title>
                    <AlertDialog.Description>Connect this accessory to your device.</AlertDialog.Description>
                </AlertDialog.Header>
                <AlertDialog.Footer>
                    <AlertDialog.Cancel>Don't allow</AlertDialog.Cancel>
                    <AlertDialog.Action>Allow</AlertDialog.Action>
                </AlertDialog.Footer>
            </AlertDialog.Content>
        </AlertDialog.Root>
        <AlertDialog.Root>
            <AlertDialog.Trigger>
                {#snippet child({ props })}<Button variant="destructive" {...props}>Delete chat</Button>{/snippet}
            </AlertDialog.Trigger>
            <AlertDialog.Content size="sm">
                <AlertDialog.Header>
                    <AlertDialog.Media class="bg-destructive/10 text-destructive dark:bg-destructive/20">
                        <Trash2Icon aria-hidden="true" />
                    </AlertDialog.Media>
                    <AlertDialog.Title>Delete chat?</AlertDialog.Title>
                    <AlertDialog.Description>This example only closes the dialog; it does not delete data.</AlertDialog.Description>
                </AlertDialog.Header>
                <AlertDialog.Footer>
                    <AlertDialog.Cancel variant="outline">Cancel</AlertDialog.Cancel>
                    <AlertDialog.Action variant="destructive">Delete</AlertDialog.Action>
                </AlertDialog.Footer>
            </AlertDialog.Content>
        </AlertDialog.Root>
    </div>
</Showcase>
