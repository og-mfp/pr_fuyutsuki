<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Shared Form Field", href: "/admin/ui/shared-form-field" }] };
</script>

<script lang="ts">
    import FormField from '@/components/shared/FormField.svelte';
    import { Button } from '@/components/ui/button';
    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    let submitted = $state('');
    const usage = `<script lang="ts">
    import FormField from '@/components/shared/FormField.svelte';
<\x2fscript>

<FormField name="email" label="Email address" type="email" description="We will email you." error={errors.email} required />`;
</script>

<Showcase {component} {usage} accessibility="Labels target their inputs; errors are announced and linked with aria-describedby. Use Field primitives for checkboxes, selects and custom controls.">
    <form class="grid max-w-sm gap-3" onsubmit={(event) => { event.preventDefault(); submitted = String(new FormData(event.currentTarget).get('email') ?? ''); }}>
        <FormField name="email" label="Email address" type="email" description="We will email you." error="Example validation error" required />
        <Button type="submit">Submit example</Button>
    </form>
    <p role="status">Submitted: {submitted || 'none'}</p>
</Showcase>
