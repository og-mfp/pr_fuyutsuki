<script lang="ts">
    import { Form } from '@inertiajs/svelte';
    import AppHead from '@/components/AppHead.svelte';
    import { Button } from '@/components/ui/button';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import PasswordInput from '@/components/PasswordInput.svelte';

    type Value = string | number;
    let { settings }: { settings: Record<string, Record<string, Value>> } = $props();
    let category = $state('general');
    let values = $state<Record<string, Value>>({});
    let changed = $state(false);
    let passwordDialog = $state<HTMLDialogElement | null>(null);
    const sensitive = $derived(category === 'authentication' || category === 'users');
    const labels: Record<string, string> = {
        general: 'General',
        authentication: 'Authentication', users: 'User management',
    };
    const choices: Record<string, string[]> = {
        'authentication.registration_mode': ['public', 'disabled'],
    };
    function selectCategory(next: string) {
        if (changed && !confirm('Discard unsaved changes?')) return;
        category = next;
        values = { ...settings[next] };
        changed = false;
    }
    function closePasswordDialog() {
        if (!passwordDialog) return;
        const input = passwordDialog.querySelector<HTMLInputElement>('input[name="current_password"]');
        if (input) input.value = '';
        passwordDialog.close();
    }
    $effect(() => {
        if (!changed) values = { ...settings[category] };
    });
</script>

<AppHead title="Application configuration" />
    <div class="space-y-6 p-4 md:p-6">
        <h1 class="text-2xl font-semibold">Application configuration</h1>
        <nav class="flex flex-wrap gap-2" aria-label="Configuration categories">
            {#each Object.keys(settings) as item}
                <Button type="button" variant={category === item ? 'default' : 'outline'} onclick={() => selectCategory(item)}>{labels[item] ?? item}</Button>
            {/each}
        </nav>
        <Form action={`/admin/configuration/${category}`} method="put" options={{ preserveScroll: true }} onSuccess={() => { changed = false; if (passwordDialog?.open) closePasswordDialog(); }}>
            {#snippet children({ errors, processing })}
                <div class="max-w-xl space-y-4">
                    {#each Object.entries(values) as [key, value]}
                        <div class="space-y-2">
                            <Label for={key}>{key.replaceAll('_', ' ')}</Label>
                            {#if choices[`${category}.${key}`]}
                                <select id={key} name={key} value={String(value)} onchange={(event) => { values[key] = event.currentTarget.value; changed = true; }} class="w-full rounded-md border p-2">
                                    {#each choices[`${category}.${key}`] as option}<option value={option}>{option}</option>{/each}
                                </select>
                            {:else}
                                <Input id={key} name={key} type={key.includes('email') ? 'email' : key === 'reauthentication_minutes' ? 'number' : 'text'} value={value} oninput={(event) => { values[key] = event.currentTarget.value; changed = true; }} />
                            {/if}
                            {#if errors[key]}<p class="text-sm text-destructive">{errors[key]}</p>{/if}
                        </div>
                    {/each}
                    {#if changed}<p class="text-sm">Unsaved changes</p>{/if}
                    <Button type={sensitive ? 'button' : 'submit'} onclick={sensitive ? () => passwordDialog?.showModal() : undefined} disabled={processing || !changed}>Save changes</Button>
                    {#if sensitive}
                        <dialog bind:this={passwordDialog} class="bg-popover text-popover-foreground fixed top-1/2 left-1/2 z-50 w-[min(24rem,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-xl border p-6 shadow-lg backdrop:bg-black/60" aria-labelledby="confirm-title">
                            <div class="space-y-4">
                                <h2 id="confirm-title" class="text-lg font-semibold">Confirm change</h2>
                                <p>Enter your current password to save these settings.</p>
                                <div class="space-y-2">
                                    <Label for="current_password">Current password</Label>
                                    <PasswordInput id="current_password" name="current_password" autocomplete="current-password" required />
                                    {#if errors.current_password}<p class="text-sm text-destructive">{errors.current_password}</p>{/if}
                                </div>
                                <div class="flex justify-end gap-2">
                                    <Button type="button" variant="outline" onclick={closePasswordDialog}>Cancel</Button>
                                    <Button type="submit" disabled={processing}>{processing ? 'Saving…' : 'Confirm and save'}</Button>
                                </div>
                            </div>
                        </dialog>
                    {/if}
                </div>
            {/snippet}
        </Form>
    </div>
