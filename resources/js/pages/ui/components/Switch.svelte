<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Switch", href: "/admin/ui/switch" }] };
</script>

<script lang="ts">
    import * as Field from '@/components/ui/field';
    import { Switch } from '@/components/ui/switch';

    let checked = $state(false);
    let checkedExample = $state(true);

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Field from '@/components/ui/field';
    import { Switch } from '@/components/ui/switch';

    let checked = $state(false);
    let checkedExample = $state(true);
<\x2fscript>

<Field.Set>
    <Field.Legend variant="label">Switch states</Field.Legend><Field.Group
        class="gap-3"
    >
        <Field.Field orientation="horizontal">
            <Switch id="switch-off" bind:checked /><Field.Label
                for="switch-off"
            >
                Off
            </Field.Label>
        </Field.Field>
        <Field.Field orientation="horizontal">
            <Switch id="switch-on" bind:checked={checkedExample} /><Field.Label
                for="switch-on"
            >
                On
            </Field.Label>
        </Field.Field>
        <Field.Field orientation="horizontal">
            <Switch id="switch-small" size="sm" /><Field.Label
                for="switch-small"
            >
                Small
            </Field.Label>
        </Field.Field>
        <Field.Field orientation="horizontal">
            <Switch id="switch-small-on" size="sm" checked /><Field.Label
                for="switch-small-on"
            >
                Small on
            </Field.Label>
        </Field.Field>
        <Field.Field orientation="horizontal" dir="rtl">
            <Switch id="switch-rtl" checked /><Field.Label for="switch-rtl">
                Right to left
            </Field.Label>
        </Field.Field>
        <Field.Field orientation="horizontal" data-invalid>
            <Switch id="switch-invalid" aria-invalid="true" /><Field.Label
                for="switch-invalid"
            >
                Invalid
            </Field.Label>
        </Field.Field>
        <Field.Field orientation="horizontal" data-disabled>
            <Switch id="switch-disabled" disabled /><Field.Label
                for="switch-disabled"
            >
                Disabled
            </Field.Label>
        </Field.Field>
    </Field.Group>
</Field.Set>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <Field.Set>
        <Field.Legend variant="label">Switch states</Field.Legend><Field.Group
            class="gap-3"
        >
            <Field.Field orientation="horizontal">
                <Switch id="switch-off" bind:checked /><Field.Label
                    for="switch-off"
                >
                    Off
                </Field.Label>
            </Field.Field>
            <Field.Field orientation="horizontal">
                <Switch
                    id="switch-on"
                    bind:checked={checkedExample}
                /><Field.Label for="switch-on">On</Field.Label>
            </Field.Field>
            <Field.Field orientation="horizontal">
                <Switch id="switch-small" size="sm" /><Field.Label
                    for="switch-small"
                >
                    Small
                </Field.Label>
            </Field.Field>
            <Field.Field orientation="horizontal">
                <Switch id="switch-small-on" size="sm" checked /><Field.Label
                    for="switch-small-on"
                >
                    Small on
                </Field.Label>
            </Field.Field>
            <Field.Field orientation="horizontal" dir="rtl">
                <Switch id="switch-rtl" checked /><Field.Label for="switch-rtl">
                    Right to left
                </Field.Label>
            </Field.Field>
            <Field.Field orientation="horizontal" data-invalid>
                <Switch id="switch-invalid" aria-invalid="true" /><Field.Label
                    for="switch-invalid"
                >
                    Invalid
                </Field.Label>
            </Field.Field>
            <Field.Field orientation="horizontal" data-disabled>
                <Switch id="switch-disabled" disabled /><Field.Label
                    for="switch-disabled"
                >
                    Disabled
                </Field.Label>
            </Field.Field>
        </Field.Group>
    </Field.Set>
</Showcase>
