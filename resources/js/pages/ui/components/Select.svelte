<script lang="ts">
    import * as Select from '@/components/ui/select';
    import * as Field from '@/components/ui/field';
    import { Button } from '@/components/ui/button';
    const options = [
        { value: 'daily', label: 'Daily digest' },
        { value: 'weekly', label: 'Weekly digest' },
    ];
    let value = $state('daily');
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
    let value = $state('daily');
    let submitted = $state('');
<\x2fscript>

<form
    class="flex max-w-sm flex-col gap-4"
    onsubmit={(event) => {
        event.preventDefault();
        submitted = String(new FormData(event.currentTarget).get('frequency'));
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
                    {#each options as option}<Select.Item value={option.value}>
                            {option.label}
                        </Select.Item>{/each}<Select.Item
                        value="unavailable"
                        disabled
                    >
                        Unavailable
                    </Select.Item>
                </Select.Group>
            </Select.Content>
        </Select.Root>
    </Field.Field><Button type="submit">Submit selection</Button>
    <p role="status">Submitted: {submitted || 'Nothing yet'}</p>
</form>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Use arrow keys and Enter to select. Submit shows the native form value. Disabled choices cannot be selected."
>
    <form
        class="flex max-w-sm flex-col gap-4"
        onsubmit={(event) => {
            event.preventDefault();
            submitted = String(
                new FormData(event.currentTarget).get('frequency'),
            );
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
                        {#each options as option}<Select.Item
                                value={option.value}
                            >
                                {option.label}
                            </Select.Item>{/each}<Select.Item
                            value="unavailable"
                            disabled
                        >
                            Unavailable
                        </Select.Item>
                    </Select.Group>
                </Select.Content>
            </Select.Root>
        </Field.Field><Button type="submit">Submit selection</Button>
        <p role="status">Submitted: {submitted || 'Nothing yet'}</p>
    </form>
</Showcase>
