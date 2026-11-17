<script module lang="ts">
    export const layout = {
        title: 'First-time setup',
        description: 'Verify the application and create its Owner account',
    };
</script>

<script lang="ts">
    import { Form } from '@inertiajs/svelte';
    import AppHead from '@/components/AppHead.svelte';
    import InputError from '@/components/InputError.svelte';
    import PasswordInput from '@/components/PasswordInput.svelte';
    import { Button } from '@/components/ui/button';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import { Spinner } from '@/components/ui/spinner';
    import * as Table from '@/components/ui/table';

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
</script>

<AppHead title="First-time setup" />

{#if checks}
<div class="flex flex-col gap-6">
    <nav aria-label="Setup progress">
        <ol class="grid grid-cols-2 gap-2 text-sm">
            {#each ['Configuration', 'Superuser'] as label, index (label)}
                <li
                    class="flex items-center gap-2"
                    aria-current={step === index + 1 ? 'step' : undefined}
                >
                    <span
                        class="flex size-7 items-center justify-center rounded-full border font-medium"
                        class:bg-primary={step >= index + 1}
                        class:text-primary-foreground={step >= index + 1}
                    >
                        {index + 1}
                    </span>
                    <span class:text-muted-foreground={step !== index + 1}>
                        {label}
                    </span>
                </li>
            {/each}
        </ol>
    </nav>

    {#if step === 1}
        <div class="grid gap-6">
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

            <Button type="button" disabled={!ready} onclick={() => (step = 2)}>
                Continue
            </Button>
        </div>
    {:else}
        <Form
            action="/setup"
            method="post"
            resetOnSuccess={['password', 'password_confirmation']}
            class="grid gap-6"
        >
            {#snippet children({ errors, processing })}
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
                        onclick={() => (step = 1)}
                    >
                        Back
                    </Button>
                    <Button type="submit" disabled={processing}>
                        {#if processing}<Spinner />{/if}
                        Create Owner
                    </Button>
                </div>
            {/snippet}
        </Form>
    {/if}
</div>
{:else}
<div class="flex min-h-48 items-center justify-center">
    <Spinner aria-label="Loading setup checks" class="size-7" />
</div>
{/if}
