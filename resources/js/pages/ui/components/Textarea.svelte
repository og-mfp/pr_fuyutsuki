<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Textarea", href: "/admin/ui/textarea" }] };
</script>

<script lang="ts">
    import * as Field from '@/components/ui/field';
    import { Textarea } from '@/components/ui/textarea';
    let value = $state('');

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Field from '@/components/ui/field';
    import { Textarea } from '@/components/ui/textarea';
    let value = $state('');
<\x2fscript>

<Field.Group class="max-w-2xl sm:grid sm:grid-cols-2">
    <Field.Field>
        <Field.Label for="textarea-empty">Empty</Field.Label><Textarea
            id="textarea-empty"
            bind:value
            placeholder="Write a message"
        />
    </Field.Field>
    <Field.Field>
        <Field.Label for="textarea-filled">Filled</Field.Label><Textarea
            id="textarea-filled"
            value="Existing message"
        />
    </Field.Field>
    <Field.Field data-invalid>
        <Field.Label for="textarea-invalid">Invalid</Field.Label><Textarea
            id="textarea-invalid"
            aria-invalid="true"
            value="Invalid message"
        />
    </Field.Field>
    <Field.Field data-disabled>
        <Field.Label for="textarea-disabled">Disabled</Field.Label><Textarea
            id="textarea-disabled"
            placeholder="Disabled"
            disabled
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
    <Field.Group class="max-w-2xl sm:grid sm:grid-cols-2">
        <Field.Field>
            <Field.Label for="textarea-empty">Empty</Field.Label><Textarea
                id="textarea-empty"
                bind:value
                placeholder="Write a message"
            />
        </Field.Field>
        <Field.Field>
            <Field.Label for="textarea-filled">Filled</Field.Label><Textarea
                id="textarea-filled"
                value="Existing message"
            />
        </Field.Field>
        <Field.Field data-invalid>
            <Field.Label for="textarea-invalid">Invalid</Field.Label><Textarea
                id="textarea-invalid"
                aria-invalid="true"
                value="Invalid message"
            />
        </Field.Field>
        <Field.Field data-disabled>
            <Field.Label for="textarea-disabled">Disabled</Field.Label><Textarea
                id="textarea-disabled"
                placeholder="Disabled"
                disabled
            />
        </Field.Field>
    </Field.Group>

    <p class="mt-3" role="status">Current value: {value || 'Empty'}</p>
</Showcase>
