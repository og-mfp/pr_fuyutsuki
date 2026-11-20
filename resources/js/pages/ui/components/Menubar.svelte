<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Menubar", href: "/admin/ui/menubar" }] };
</script>

<script lang="ts">
    import * as Menubar from '@/components/ui/menubar';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Menubar from '@/components/ui/menubar';
<\x2fscript>

<Menubar.Root>
    <Menubar.Menu>
        <Menubar.Trigger>File</Menubar.Trigger><Menubar.Content>
            <Menubar.Group>
                <Menubar.Item>New</Menubar.Item><Menubar.Item>
                    Open
                </Menubar.Item>
            </Menubar.Group>
        </Menubar.Content>
    </Menubar.Menu>
</Menubar.Root>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <Menubar.Root>
        <Menubar.Menu>
            <Menubar.Trigger>File</Menubar.Trigger><Menubar.Content>
                <Menubar.Group>
                    <Menubar.Item>New</Menubar.Item><Menubar.Item>
                        Open
                    </Menubar.Item>
                </Menubar.Group>
            </Menubar.Content>
        </Menubar.Menu>
    </Menubar.Root>
</Showcase>
