<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Radio Group", href: "/admin/ui/radio-group" }] };
</script>

<script lang="ts">
    import * as Field from '@/components/ui/field';
    import * as RadioGroup from '@/components/ui/radio-group';
    let value = $state('one');

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Field from '@/components/ui/field';
    import * as RadioGroup from '@/components/ui/radio-group';
    let value = $state('one');
<\x2fscript>

<Field.Set>
    <Field.Legend variant="label">Choose one</Field.Legend><RadioGroup.Root
        bind:value
    >
        <Field.Group class="gap-3">
            <Field.Field orientation="horizontal">
                <RadioGroup.Item value="one" id="radio-one" /><Field.Label
                    for="radio-one"
                >
                    First
                </Field.Label>
            </Field.Field><Field.Field orientation="horizontal">
                <RadioGroup.Item value="two" id="radio-two" /><Field.Label
                    for="radio-two"
                >
                    Second
                </Field.Label>
            </Field.Field>
        </Field.Group>
    </RadioGroup.Root>
</Field.Set>

<p class="mt-3" role="status">Current value: {value || 'Empty'}</p>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <Field.Set>
        <Field.Legend variant="label">Choose one</Field.Legend><RadioGroup.Root
            bind:value
        >
            <Field.Group class="gap-3">
                <Field.Field orientation="horizontal">
                    <RadioGroup.Item value="one" id="radio-one" /><Field.Label
                        for="radio-one"
                    >
                        First
                    </Field.Label>
                </Field.Field><Field.Field orientation="horizontal">
                    <RadioGroup.Item value="two" id="radio-two" /><Field.Label
                        for="radio-two"
                    >
                        Second
                    </Field.Label>
                </Field.Field>
            </Field.Group>
        </RadioGroup.Root>
    </Field.Set>

    <p class="mt-3" role="status">Current value: {value || 'Empty'}</p>
</Showcase>
