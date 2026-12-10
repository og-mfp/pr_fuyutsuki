<script module lang="ts">
    export const layout = {
        title: 'First-time setup',
        description: 'Verify the application and create its Owner account',
    };
</script>

<script lang="ts">
    import { fade, fly } from 'svelte/transition';
    import { tick } from 'svelte';
    import { Form } from '@inertiajs/svelte';
    import AppHead from '@/components/AppHead.svelte';
    import InputError from '@/components/InputError.svelte';
    import PasswordInput from '@/components/PasswordInput.svelte';
    import { Button } from '@/components/ui/button';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import { Spinner } from '@/components/ui/spinner';
    import * as Table from '@/components/ui/table';
    import Stepper from '@/components/features/setup/Stepper.svelte';

    let {
        checks,
        passwordRules,
    }: {
        checks?: { label: string; ready: boolean; detail: string }[];
        passwordRules: string;
    } = $props();

    const ready = $derived((checks ?? []).every((check) => check.ready));
    const attention = $derived((checks ?? []).filter((check) => !check.ready));
    let step = $state(1);
    let formError = $state(false);
    let stepContainer: HTMLDivElement = $state()!;
    let heightAnimation: Animation | undefined;

    async function changeStep(next: number) {
        const height = stepContainer.getBoundingClientRect().height;
        heightAnimation?.cancel();
        step = next;
        await tick();
        const panel = stepContainer.querySelector<HTMLElement>(`[data-step="${next}"]`);
        if (!panel) return;
        const nextHeight = panel.offsetHeight;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        heightAnimation = stepContainer.animate(
            [{ height: `${height}px` }, { height: `${nextHeight}px` }],
            { duration: 250, easing: 'ease' },
        );
    }
</script>

<AppHead title="First-time setup" />

{#if checks}
<div class="flex flex-col gap-6" transition:fade={{ duration: 180 }}>
    <Stepper current={step} steps={[
        { label: 'Configuration', status: !ready ? 'error' : step > 1 ? 'complete' : 'active' },
        { label: 'Superuser', status: step === 2 ? (formError ? 'error' : 'active') : 'upcoming' },
    ]} />

    <div bind:this={stepContainer} class="grid w-full grid-cols-1 overflow-hidden [&>*]:col-start-1 [&>*]:row-start-1">
    {#if step === 1}
        <div data-step="1" class="grid h-fit gap-6" in:fly={{ x: -32, duration: 250 }} out:fly={{ x: -32, duration: 250 }}>
            <ul class="grid gap-2 text-sm" aria-label="Configuration checks">
                {#each checks.filter((check) => check.ready) as check (check.label)}
                    <li class="flex items-start justify-between gap-4">
                        <span>{check.label}</span>
                        <span class="text-green-600">Ready</span>
                    </li>
                {/each}
            </ul>

            {#if attention.length > 0}
                <section
                    class="overflow-hidden rounded-md border border-amber-500/50 bg-amber-500/10"
                    aria-labelledby="needs-attention"
                >
                    <h2 id="needs-attention" class="px-3 pt-3 font-medium text-amber-700">
                        Needs attention
                    </h2>
                    <Table.Root>
                        <Table.Header>
                            <Table.Row class="border-amber-500/30 hover:bg-transparent">
                                <Table.Head class="text-amber-700">Check</Table.Head>
                                <Table.Head class="text-amber-700">Required action</Table.Head>
                            </Table.Row>
                        </Table.Header>
                        <Table.Body>
                            {#each attention as check (check.label)}
                                <Table.Row class="border-amber-500/30 hover:bg-transparent">
                                    <Table.Cell class="font-medium whitespace-normal">
                                        {check.label}
                                    </Table.Cell>
                                    <Table.Cell class="whitespace-normal text-amber-700">
                                        {check.detail}
                                    </Table.Cell>
                                </Table.Row>
                            {/each}
                        </Table.Body>
                    </Table.Root>
                </section>
            {/if}

            <Button type="button" disabled={!ready} onclick={() => changeStep(2)}>
                Continue
            </Button>
        </div>
    {:else}
        <Form
            action="/setup"
            method="post"
            resetOnSuccess={['password', 'password_confirmation']}
            onStart={() => (formError = false)}
            onError={() => (formError = true)}
            class="grid h-fit w-full min-w-0 gap-6"
        >
            {#snippet children({ errors, processing })}
                <div data-step="2" class="grid gap-6" in:fly={{ x: 32, duration: 250 }} out:fly={{ x: 32, duration: 250 }}>
                    <InputError message={errors.configuration} />

                    <div class="grid gap-2">
                        <Label for="name">Superuser name</Label>
                        <Input id="name" name="name" autocomplete="name" required />
                        <InputError message={errors.name} />
                    </div>

                    <div class="grid gap-2">
                        <Label for="email">Email address</Label>
                        <Input
                            id="email"
                            name="email"
                            type="email"
                            autocomplete="email"
                            required
                        />
                        <InputError message={errors.email} />
                    </div>

                    <div class="grid gap-2">
                        <Label for="password">Password</Label>
                        <PasswordInput
                            id="password"
                            name="password"
                            autocomplete="new-password"
                            passwordrules={passwordRules}
                            required
                        />
                        <InputError message={errors.password} />
                    </div>

                    <div class="grid gap-2">
                        <Label for="password_confirmation">Confirm password</Label>
                        <PasswordInput
                            id="password_confirmation"
                            name="password_confirmation"
                            autocomplete="new-password"
                            passwordrules={passwordRules}
                            required
                        />
                        <InputError message={errors.password_confirmation} />
                    </div>

                    <div class="grid grid-cols-2 gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={processing}
                            onclick={() => changeStep(1)}
                        >
                            Back
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {#if processing}<Spinner />{/if}
                            Create Owner
                        </Button>
                    </div>
                </div>
            {/snippet}
        </Form>
    {/if}
    </div>
</div>
{:else}
<div class="flex min-h-48 items-center justify-center" transition:fade={{ duration: 180 }}>
    <Spinner aria-label="Loading setup checks" class="size-7" />
</div>
{/if}
