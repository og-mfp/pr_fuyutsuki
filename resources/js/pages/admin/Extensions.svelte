<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: 'Extension Manager', href: '/admin/extensions' }] };
</script>

<script lang="ts">
    import { untrack } from 'svelte';
    import { router } from '@inertiajs/svelte';
    import AppHead from '@/components/AppHead.svelte';
    import InputError from '@/components/InputError.svelte';
    import PageHeader from '@/components/shared/PageHeader.svelte';
    import { Button } from '@/components/ui/button';
    import * as Card from '@/components/ui/card';
    import * as Select from '@/components/ui/select';
    import { Switch } from '@/components/ui/switch';
    import { Label } from '@/components/ui/label';
    import { Input } from '@/components/ui/input';

    let { finance, errors }: { finance: { enabled: boolean; default_period: string; number_format: string; currency: string }; errors: Record<string, string> } = $props();
    let enabled = $state(untrack(() => finance.enabled));
    let period = $state(untrack(() => finance.default_period));
    let numberFormat = $state(untrack(() => finance.number_format));
    let currency = $state(untrack(() => finance.currency));
    let processing = $state(false);
</script>

<AppHead title="Extension Manager" />
<div class="flex flex-col gap-6 p-4 md:p-6">
    <PageHeader title="Extension Manager" description="Manage extensions and their settings." />
    <form class="space-y-6" onsubmit={(event) => {
        event.preventDefault();
        router.put('/admin/extensions/finance', { enabled, default_period: period, number_format: numberFormat, currency }, { onStart: () => processing = true, onFinish: () => processing = false });
    }}>
        <Card.Root>
            <Card.Header><Card.Title>Finance settings</Card.Title><Card.Description>Manage Finance and choose how reports and amounts are displayed.</Card.Description></Card.Header>
            <Card.Content>
                <div class="flex flex-wrap items-center justify-between gap-4 rounded-lg border p-4">
                    <div class="space-y-1">
                        <Label for="finance-enabled">Enable Finance</Label>
                        <p class="text-sm text-muted-foreground">Disabling Finance hides it and prevents access. Existing entries are retained.</p>
                    </div>
                    <Switch id="finance-enabled" checked={enabled} onCheckedChange={(value) => enabled = value} />
                </div>
                <InputError message={errors?.enabled} />
            </Card.Content>
            <Card.Content class="grid gap-5 sm:grid-cols-2">
                <div class="grid gap-2">
                    <Label for="finance-period">Default report period</Label>
                    <Select.Root type="single" bind:value={period} disabled={!enabled}>
                        <Select.Trigger id="finance-period" class="w-full"><Select.Value /></Select.Trigger>
                        <Select.Content><Select.Group><Select.Item value="weekly">Weekly</Select.Item><Select.Item value="monthly">Monthly</Select.Item><Select.Item value="yearly">Yearly</Select.Item></Select.Group></Select.Content>
                    </Select.Root>
                    <InputError message={errors?.default_period} />
                </div>
                <div class="grid gap-2">
                    <Label for="finance-number-format">Number format</Label>
                    <Select.Root type="single" bind:value={numberFormat} disabled={!enabled}>
                        <Select.Trigger id="finance-number-format" class="w-full"><Select.Value /></Select.Trigger>
                        <Select.Content><Select.Group><Select.Item value="1,234.56">1,234.56</Select.Item><Select.Item value="1.234,56">1.234,56</Select.Item><Select.Item value="1 234,56">1 234,56</Select.Item></Select.Group></Select.Content>
                    </Select.Root>
                    <InputError message={errors?.number_format} />
                </div>
                <div class="grid gap-2">
                    <Label for="finance-currency">Currency code</Label>
                    <Input id="finance-currency" bind:value={currency} maxlength={3} pattern={'[A-Z]{3}'} required disabled={!enabled} />
                    <InputError message={errors?.currency} />
                    <p class="text-sm text-muted-foreground">Use a three-letter uppercase code. Changing currency does not convert existing entries.</p>
                </div>
            </Card.Content>
            <Card.Footer class="justify-end border-t pt-6">
                <Button type="submit" disabled={processing}>Save changes</Button>
            </Card.Footer>
        </Card.Root>
    </form>
</div>
