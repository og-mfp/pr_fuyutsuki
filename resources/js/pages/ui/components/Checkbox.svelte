<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Checkbox", href: "/admin/ui/checkbox" }] };
</script>

<script lang="ts">
    import { Button } from '@/components/ui/button';
    import { Checkbox } from '@/components/ui/checkbox';
    import * as Field from '@/components/ui/field';

    let submitted = $state('');
    let checked = $state(false);
    let checkedExample = $state(true);
    let indeterminate = $state(true);

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Button } from '@/components/ui/button';
    import { Checkbox } from '@/components/ui/checkbox';
    import * as Field from '@/components/ui/field';

    let submitted = $state('');
    let checked = $state(false);
    let checkedExample = $state(true);
    let indeterminate = $state(true);
<\x2fscript>

<form
    onsubmit={(event) => {
        event.preventDefault();
        submitted =
            new FormData(event.currentTarget).get('agreement') === 'yes'
                ? 'Accepted'
                : 'Not accepted';
    }}
>
    <Field.Set>
        <Field.Legend variant="label">Checkbox states</Field.Legend><Field.Group
            class="gap-3"
        >
            <Field.Field orientation="horizontal">
                <Checkbox
                    id="checkbox-unchecked"
                    name="agreement"
                    value="yes"
                    bind:checked
                /><Field.Label for="checkbox-unchecked">Unchecked</Field.Label>
            </Field.Field>
            <Field.Field orientation="horizontal">
                <Checkbox
                    id="checkbox-checked"
                    bind:checked={checkedExample}
                /><Field.Label for="checkbox-checked">Checked</Field.Label>
            </Field.Field>
            <Field.Field orientation="horizontal">
                <Checkbox
                    id="checkbox-indeterminate"
                    bind:indeterminate
                /><Field.Label for="checkbox-indeterminate">
                    Indeterminate
                </Field.Label>
            </Field.Field>
            <Field.Field orientation="horizontal" data-disabled>
                <Checkbox id="checkbox-disabled" disabled /><Field.Label
                    for="checkbox-disabled"
                >
                    Disabled
                </Field.Label>
            </Field.Field>
        </Field.Group>
    </Field.Set><Button type="submit" class="mt-4">Submit checkbox</Button>
    <p role="status" class="mt-3">Submitted: {submitted || 'Nothing yet'}</p>
</form>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Space changes the focused checkbox. Submit shows the named checkbox value; unchecked controls are omitted from FormData."
>
    <form
        onsubmit={(event) => {
            event.preventDefault();
            submitted =
                new FormData(event.currentTarget).get('agreement') === 'yes'
                    ? 'Accepted'
                    : 'Not accepted';
        }}
    >
        <Field.Set>
            <Field.Legend variant="label">
                Checkbox states
            </Field.Legend><Field.Group class="gap-3">
                <Field.Field orientation="horizontal">
                    <Checkbox
                        id="checkbox-unchecked"
                        name="agreement"
                        value="yes"
                        bind:checked
                    /><Field.Label for="checkbox-unchecked">
                        Unchecked
                    </Field.Label>
                </Field.Field>
                <Field.Field orientation="horizontal">
                    <Checkbox
                        id="checkbox-checked"
                        bind:checked={checkedExample}
                    /><Field.Label for="checkbox-checked">Checked</Field.Label>
                </Field.Field>
                <Field.Field orientation="horizontal">
                    <Checkbox
                        id="checkbox-indeterminate"
                        bind:indeterminate
                    /><Field.Label for="checkbox-indeterminate">
                        Indeterminate
                    </Field.Label>
                </Field.Field>
                <Field.Field orientation="horizontal" data-disabled>
                    <Checkbox id="checkbox-disabled" disabled /><Field.Label
                        for="checkbox-disabled"
                    >
                        Disabled
                    </Field.Label>
                </Field.Field>
            </Field.Group>
        </Field.Set><Button type="submit" class="mt-4">Submit checkbox</Button>
        <p role="status" class="mt-3">
            Submitted: {submitted || 'Nothing yet'}
        </p>
    </form>
</Showcase>
