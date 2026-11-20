<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Command", href: "/admin/ui/command" }] };
</script>

<script lang="ts">
    import * as Command from '@/components/ui/command';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Command from '@/components/ui/command';
<\x2fscript>

<Command.Root class="max-w-sm rounded-lg border">
    <Command.Input placeholder="Search commands" /><Command.List>
        <Command.Empty>No results.</Command.Empty><Command.Group
            heading="Suggestions"
        >
            <Command.Item value="profile">Profile</Command.Item><Command.Item
                value="settings"
            >
                Settings
            </Command.Item>
        </Command.Group>
    </Command.List>
</Command.Root>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <Command.Root class="max-w-sm rounded-lg border">
        <Command.Input placeholder="Search commands" /><Command.List>
            <Command.Empty>No results.</Command.Empty><Command.Group
                heading="Suggestions"
            >
                <Command.Item value="profile">
                    Profile
                </Command.Item><Command.Item value="settings">
                    Settings
                </Command.Item>
            </Command.Group>
        </Command.List>
    </Command.Root>
</Showcase>
