<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Alert", href: "/admin/ui/alert" }] };
</script>

<script lang="ts">
    import CircleAlertIcon from '@lucide/svelte/icons/circle-alert';
    import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
    import InfoIcon from '@lucide/svelte/icons/info';
    import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert';
    import * as Alert from '@/components/ui/alert';
    import { Button } from '@/components/ui/button';
    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';

    let { component }: { component: CatalogEntry } = $props();
    let actionMessage = $state('');
    const usage = `<script lang="ts">
    import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
    import CircleAlertIcon from '@lucide/svelte/icons/circle-alert';
    import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert';
    import * as Alert from '@/components/ui/alert';
    import { Button } from '@/components/ui/button';
<\x2fscript>

<!-- Basic tone with icon. -->
<Alert.Root class="max-w-lg">
    <CircleCheckIcon aria-hidden="true" />
    <Alert.Title>Profile updated</Alert.Title>
    <Alert.Description>Your changes are saved.</Alert.Description>
</Alert.Root>

<!-- Custom tone classes follow shadcn-svelte custom color guidance. -->
<Alert.Root class="max-w-lg border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-50">
    <TriangleAlertIcon aria-hidden="true" />
    <Alert.Title>Subscription expiring</Alert.Title>
    <Alert.Description>Renew to keep access to your workspace.</Alert.Description>
</Alert.Root>

<!-- Destructive tone. -->
<Alert.Root variant="destructive" class="max-w-lg">
    <CircleAlertIcon aria-hidden="true" />
    <Alert.Title>Payment failed</Alert.Title>
    <Alert.Description>Check your payment method and try again.</Alert.Description>
</Alert.Root>

<!-- Alert.Action positions an action in the alert. -->
<Alert.Root class="max-w-lg">
    <InfoIcon aria-hidden="true" />
    <Alert.Title>Dark mode is available</Alert.Title>
    <Alert.Description>Enable it under your profile settings.</Alert.Description>
    <Alert.Action>
        <Button size="xs" onclick={() => (actionMessage = 'Settings opened')}>
            Enable
        </Button>
    </Alert.Action>
</Alert.Root>
<p role="status">{actionMessage}</p>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Alerts include an icon, clear title and description. Action buttons have visible text and remain keyboard accessible."
>
    <div class="flex max-w-lg flex-col gap-4">
        <Alert.Root>
            <CircleCheckIcon aria-hidden="true" />
            <Alert.Title>Profile updated</Alert.Title>
            <Alert.Description>Your changes are saved.</Alert.Description>
        </Alert.Root>
        <Alert.Root class="border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-50">
            <TriangleAlertIcon aria-hidden="true" />
            <Alert.Title>Subscription expiring</Alert.Title>
            <Alert.Description>Renew to keep access to your workspace.</Alert.Description>
        </Alert.Root>
        <Alert.Root variant="destructive">
            <CircleAlertIcon aria-hidden="true" />
            <Alert.Title>Payment failed</Alert.Title>
            <Alert.Description>Check your payment method and try again.</Alert.Description>
        </Alert.Root>
        <Alert.Root>
            <InfoIcon aria-hidden="true" />
            <Alert.Title>Dark mode is available</Alert.Title>
            <Alert.Description>Enable it under your profile settings.</Alert.Description>
            <Alert.Action>
                <Button size="xs" onclick={() => (actionMessage = 'Settings opened')}>
                    Enable
                </Button>
            </Alert.Action>
        </Alert.Root>
        <p role="status">{actionMessage}</p>
    </div>
</Showcase>
