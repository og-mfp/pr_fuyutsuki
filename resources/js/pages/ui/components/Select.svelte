<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Select", href: "/admin/ui/select" }] };
</script>

<script lang="ts">
    import * as Select from '@/components/ui/select';
    import * as Field from '@/components/ui/field';
    import { Button } from '@/components/ui/button';
    const options = [
        { value: 'daily', label: 'Daily digest' },
        { value: 'weekly', label: 'Weekly digest' },
    ];
    const technologies = [
        { value: 'laravel', label: 'Laravel' },
        { value: 'svelte', label: 'Svelte' },
        { value: 'typescript', label: 'TypeScript' },
    ];
    let value = $state('daily');
    let technology = $state('');
    let submitted = $state('');

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Select from '@/components/ui/select';
    import * as Field from '@/components/ui/field';
    import { Button } from '@/components/ui/button';
    const options = [
        { value: 'daily', label: 'Daily digest' },
        { value: 'weekly', label: 'Weekly digest' },
    ];
    const technologies = [
        { value: 'laravel', label: 'Laravel' },
        { value: 'svelte', label: 'Svelte' },
        { value: 'typescript', label: 'TypeScript' },
    ];
    let value = $state('daily');
    let technology = $state('');
    let submitted = $state('');
<\x2fscript>

<form
    class="flex max-w-sm flex-col gap-4"
    onsubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        submitted = String(data.get('frequency')) + ' / ' + String(data.get('technology'));
    }}
>
    <Field.Field>
        <Field.Label for="frequency">Frequency</Field.Label><Select.Root
            type="single"
            name="frequency"
            items={options}
            bind:value
        >
            <Select.Trigger id="frequency">
                <Select.Value placeholder="Choose frequency" />
            </Select.Trigger><Select.Content>
                <Select.Group>
                    <Select.Item value="daily">Daily digest</Select.Item>
                    <Select.Item value="weekly">Weekly digest</Select.Item>
                    <Select.Item value="unavailable" disabled>Unavailable</Select.Item>
                </Select.Group>
            </Select.Content>
        </Select.Root>
    </Field.Field>
    <Field.Field>
        <Field.Label for="technology">Searchable technology</Field.Label>
        <Select.Searchable id="technology" options={technologies} bind:value={technology} name="technology" placeholder="Choose technology" searchPlaceholder="Type to search technologies" />
    </Field.Field>
    <Button type="submit">Submit selection</Button>
    <p role="status">Submitted: {submitted || 'Nothing yet'}</p>
</form>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Use arrow keys and Enter to select. The searchable select filters as you type. Submit shows both selected form values."
>
    <form
        class="flex max-w-sm flex-col gap-4"
        onsubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            submitted = String(data.get('frequency')) + ' / ' + String(data.get('technology'));
        }}
    >
        <Field.Field>
            <Field.Label for="frequency">Frequency</Field.Label><Select.Root
                type="single"
                name="frequency"
                items={options}
                bind:value
            >
                <Select.Trigger id="frequency">
                    <Select.Value placeholder="Choose frequency" />
                </Select.Trigger><Select.Content>
                    <Select.Group>
                        <Select.Item value="daily">Daily digest</Select.Item>
                        <Select.Item value="weekly">Weekly digest</Select.Item>
                        <Select.Item value="unavailable" disabled>Unavailable</Select.Item>
                    </Select.Group>
                </Select.Content>
            </Select.Root>
        </Field.Field>
        <Field.Field>
            <Field.Label for="technology">Searchable technology</Field.Label>
            <Select.Searchable
                id="technology"
                options={technologies}
                bind:value={technology}
                name="technology"
                placeholder="Choose technology"
                searchPlaceholder="Type to search technologies"
            />
        </Field.Field>
        <Button type="submit">Submit selection</Button>
        <p role="status">Submitted: {submitted || 'Nothing yet'}</p>
    </form>
</Showcase>
