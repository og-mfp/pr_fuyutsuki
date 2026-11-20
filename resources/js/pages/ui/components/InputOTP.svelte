<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Input OTP", href: "/admin/ui/input-otp" }] };
</script>

<script lang="ts">
    import * as InputOTP from '@/components/ui/input-otp';
    let value = $state('');

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as InputOTP from '@/components/ui/input-otp';
    let value = $state('');
<\x2fscript>

<InputOTP.Root maxlength={6} bind:value aria-label="Verification code">
    {#snippet children({ cells })}<InputOTP.Group>
            {#each cells as cell}<InputOTP.Slot {cell} />{/each}
        </InputOTP.Group>{/snippet}
</InputOTP.Root>

<p class="mt-3" role="status">Current value: {value || 'Empty'}</p>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <InputOTP.Root maxlength={6} bind:value aria-label="Verification code">
        {#snippet children({ cells })}<InputOTP.Group>
                {#each cells as cell}<InputOTP.Slot {cell} />{/each}
            </InputOTP.Group>{/snippet}
    </InputOTP.Root>

    <p class="mt-3" role="status">Current value: {value || 'Empty'}</p>
</Showcase>
