<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Input", href: "/admin/ui/input" }] };
</script>

<script lang="ts">
    import { Input } from '@/components/ui/input';
    import * as Field from '@/components/ui/field';
    import { Button } from '@/components/ui/button';
    let name = $state('Ada');
    let submitted = $state('');

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Input } from '@/components/ui/input';
    import * as Field from '@/components/ui/field';
    import { Button } from '@/components/ui/button';
    let name = $state('Ada');
    let submitted = $state('');
<\x2fscript>

<form
    onsubmit={(event) => {
        event.preventDefault();
        submitted = name;
    }}
    class="max-w-md"
>
    <Field.Group>
        <Field.Field>
            <Field.Label for="example-name">Name</Field.Label><Input
                id="example-name"
                name="name"
                bind:value={name}
                required
            /><Field.Description>
                Type a name and submit with Enter.
            </Field.Description>
        </Field.Field>
        <Field.Field data-invalid>
            <Field.Label for="invalid-email">Invalid email</Field.Label><Input
                id="invalid-email"
                aria-invalid="true"
                aria-describedby="email-error"
                value="invalid"
            /><Field.Error id="email-error">
                Enter a valid email address.
            </Field.Error>
        </Field.Field>
        <Field.Field data-disabled>
            <Field.Label for="disabled-input">Disabled</Field.Label><Input
                id="disabled-input"
                disabled
                value="Read only example"
            />
        </Field.Field>
        <Button type="submit">Submit name</Button>
        <p role="status">Submitted: {submitted || 'Nothing yet'}</p>
    </Field.Group>
</form>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <form
        onsubmit={(event) => {
            event.preventDefault();
            submitted = name;
        }}
        class="max-w-md"
    >
        <Field.Group>
            <Field.Field>
                <Field.Label for="example-name">Name</Field.Label><Input
                    id="example-name"
                    name="name"
                    bind:value={name}
                    required
                /><Field.Description>
                    Type a name and submit with Enter.
                </Field.Description>
            </Field.Field>
            <Field.Field data-invalid>
                <Field.Label for="invalid-email">
                    Invalid email
                </Field.Label><Input
                    id="invalid-email"
                    aria-invalid="true"
                    aria-describedby="email-error"
                    value="invalid"
                /><Field.Error id="email-error">
                    Enter a valid email address.
                </Field.Error>
            </Field.Field>
            <Field.Field data-disabled>
                <Field.Label for="disabled-input">Disabled</Field.Label><Input
                    id="disabled-input"
                    disabled
                    value="Read only example"
                />
            </Field.Field>
            <Button type="submit">Submit name</Button>
            <p role="status">Submitted: {submitted || 'Nothing yet'}</p>
        </Field.Group>
    </form>
</Showcase>
