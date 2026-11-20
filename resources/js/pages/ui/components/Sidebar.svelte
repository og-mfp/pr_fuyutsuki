<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Sidebar", href: "/admin/ui/sidebar" }] };
</script>

<script lang="ts">
    import * as Sidebar from '@/components/ui/sidebar';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Sidebar from '@/components/ui/sidebar';
<\x2fscript>

<div class="flex flex-col gap-4">
    <p>
        This page uses the live application sidebar. Toggle it here or with
        Ctrl/Cmd+B; on mobile it opens as a modal sheet.
    </p>
    <Sidebar.Trigger /><Sidebar.Group class="max-w-xs rounded-lg border">
        <Sidebar.GroupLabel>Sample navigation</Sidebar.GroupLabel><Sidebar.Menu>
            <Sidebar.MenuItem>
                <Sidebar.MenuButton isActive>
                    {#snippet child({ props })}<a
                            {...props}
                            href="/admin/ui/sidebar"
                        >
                            Sidebar example
                        </a>{/snippet}
                </Sidebar.MenuButton>
            </Sidebar.MenuItem><Sidebar.MenuItem>
                <Sidebar.MenuButton>
                    {#snippet child({ props })}<a {...props} href="/admin/ui">
                            Catalog
                        </a>{/snippet}
                </Sidebar.MenuButton>
            </Sidebar.MenuItem>
        </Sidebar.Menu>
    </Sidebar.Group>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Test collapse, Ctrl/Cmd+B, and the mobile sheet. Active and inactive navigation entries are shown."
>
    <div class="flex flex-col gap-4">
        <p>
            This page uses the live application sidebar. Toggle it here or with
            Ctrl/Cmd+B; on mobile it opens as a modal sheet.
        </p>
        <Sidebar.Trigger /><Sidebar.Group class="max-w-xs rounded-lg border">
            <Sidebar.GroupLabel>
                Sample navigation
            </Sidebar.GroupLabel><Sidebar.Menu>
                <Sidebar.MenuItem>
                    <Sidebar.MenuButton isActive>
                        {#snippet child({ props })}<a
                                {...props}
                                href="/admin/ui/sidebar"
                            >
                                Sidebar example
                            </a>{/snippet}
                    </Sidebar.MenuButton>
                </Sidebar.MenuItem><Sidebar.MenuItem>
                    <Sidebar.MenuButton>
                        {#snippet child({ props })}<a
                                {...props}
                                href="/admin/ui"
                            >
                                Catalog
                            </a>{/snippet}
                    </Sidebar.MenuButton>
                </Sidebar.MenuItem>
            </Sidebar.Menu>
        </Sidebar.Group>
    </div>
</Showcase>
