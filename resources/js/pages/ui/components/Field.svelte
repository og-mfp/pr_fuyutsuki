<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Field", href: "/admin/ui/field" }] };
</script>

<script lang="ts">
    import * as Field from '@/components/ui/field';
    import { Input } from '@/components/ui/input';
    let value = $state('');

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Field from '@/components/ui/field';
    import { Input } from '@/components/ui/input';
    let value = $state('');
<\x2fscript>

<Field.Group class="max-w-xl">
    <Field.Field>
        <Field.Label for="ui-field-vertical">Email</Field.Label><Input
            bind:value
            id="ui-field-vertical"
            type="email"
            placeholder="you@example.com"
        /><Field.Description>Vertical field.</Field.Description>
    </Field.Field><Field.Field orientation="horizontal">
        <Field.Label for="ui-field-horizontal">Name</Field.Label><Input
            id="ui-field-horizontal"
            placeholder="Ada Lovelace"
        />
    </Field.Field>
</Field.Group>

<p class="mt-3" role="status">Current value: {value || 'Empty'}</p>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <Field.Group class="max-w-xl">
        <Field.Field>
            <Field.Label for="ui-field-vertical">Email</Field.Label><Input
                bind:value
                id="ui-field-vertical"
                type="email"
                placeholder="you@example.com"
            /><Field.Description>Vertical field.</Field.Description>
        </Field.Field><Field.Field orientation="horizontal">
            <Field.Label for="ui-field-horizontal">Name</Field.Label><Input
                id="ui-field-horizontal"
                placeholder="Ada Lovelace"
            />
        </Field.Field>
    </Field.Group>

    <p class="mt-3" role="status">Current value: {value || 'Empty'}</p>
</Showcase>
