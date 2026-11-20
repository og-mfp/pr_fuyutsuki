<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Shared Accordion", href: "/admin/ui/shared-accordion" }] };
</script>

<script lang="ts">
    import Accordion from '@/components/shared/Accordion.svelte';
    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    let selected = $state('');
    const items = [
        { value: 'general', title: 'General settings', content: 'Manage application settings.' },
        { value: 'security', title: 'Security', content: 'Configure security settings.' },
        { value: 'locked', title: 'Unavailable', content: 'Disabled section.', disabled: true },
    ];
    const usage = `<script lang="ts">
    import Accordion from '@/components/shared/Accordion.svelte';
    let selected = $state('');
    const items = [{ value: 'general', title: 'General', content: 'Settings' }];
<\x2fscript>

<Accordion type="single" {items} value={selected} onValueChange={(value) => selected = value} />
<Accordion type="multiple" {items} defaultValue={['general']} />`;
</script>

<Showcase {component} {usage} accessibility="Use Tab and Enter or Space on headings; disabled headings cannot open. Use the content snippet for rich content, without HTML strings.">
    <div class="grid gap-5 md:grid-cols-2">
        <div><h2 class="font-medium">Controlled single selection</h2><Accordion type="single" {items} value={selected} onValueChange={(value) => selected = value} /><p role="status">Selected: {selected || 'none'}</p></div>
        <div><h2 class="font-medium">Default multiple selection and rich content</h2><Accordion type="multiple" {items} defaultValue={['general']}>
            {#snippet content(item)}<p><strong>{item.title}:</strong> {item.content}</p>{/snippet}
        </Accordion></div>
    </div>
</Showcase>
