<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Tabs", href: "/admin/ui/tabs" }] };
</script>

<script lang="ts">
    import AppWindowIcon from '@lucide/svelte/icons/app-window';
    import CodeIcon from '@lucide/svelte/icons/code';
    import * as Card from '@/components/ui/card';
    import * as Tabs from '@/components/ui/tabs';
    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';

    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import AppWindowIcon from '@lucide/svelte/icons/app-window';
    import CodeIcon from '@lucide/svelte/icons/code';
    import * as Card from '@/components/ui/card';
    import * as Tabs from '@/components/ui/tabs';
<\x2fscript>

<section class="flex flex-col gap-2">
    <h2 class="text-base font-medium">Default</h2>
    <Tabs.Root value="overview" class="w-full max-w-sm">
        <Tabs.List aria-label="Project sections">
            <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
            <Tabs.Trigger value="analytics">Analytics</Tabs.Trigger>
            <Tabs.Trigger value="reports">Reports</Tabs.Trigger>
            <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">
            <Card.Root>
                <Card.Header>
                    <Card.Title>Overview</Card.Title>
                    <Card.Description>View your project activity.</Card.Description>
                </Card.Header>
                <Card.Content>There are 12 active projects.</Card.Content>
            </Card.Root>
        </Tabs.Content>
        <Tabs.Content value="analytics">
            <Card.Root>
                <Card.Header>
                    <Card.Title>Analytics</Card.Title>
                    <Card.Description>Track project performance.</Card.Description>
                </Card.Header>
                <Card.Content>Page views increased this month.</Card.Content>
            </Card.Root>
        </Tabs.Content>
        <Tabs.Content value="reports"><Card.Root><Card.Header><Card.Title>Reports</Card.Title><Card.Description>View your project reports.</Card.Description></Card.Header><Card.Content>Your reports are ready.</Card.Content></Card.Root></Tabs.Content>
        <Tabs.Content value="settings"><Card.Root><Card.Header><Card.Title>Settings</Card.Title><Card.Description>Manage your preferences.</Card.Description></Card.Header><Card.Content>Configure your project settings.</Card.Content></Card.Root></Tabs.Content>
    </Tabs.Root>
</section>
<section class="flex flex-col gap-2">
    <h2 class="text-base font-medium">Line</h2>
    <Tabs.Root value="overview">
        <Tabs.List variant="line" aria-label="Reports">
            <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
            <Tabs.Trigger value="analytics">Analytics</Tabs.Trigger>
            <Tabs.Trigger value="reports">Reports</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">Overview of your reports.</Tabs.Content>
        <Tabs.Content value="analytics">Track your report activity.</Tabs.Content>
        <Tabs.Content value="reports">Your reports are ready to view.</Tabs.Content>
    </Tabs.Root>
</section>
<section class="flex flex-col gap-2">
    <h2 class="text-base font-medium">Vertical</h2>
    <Tabs.Root value="account" orientation="vertical">
        <Tabs.List aria-label="Settings">
            <Tabs.Trigger value="account">Account</Tabs.Trigger>
            <Tabs.Trigger value="password">Password</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="account">Manage your account.</Tabs.Content>
        <Tabs.Content value="password">Manage your password.</Tabs.Content>
    </Tabs.Root>
</section>
<section class="flex flex-col gap-2">
    <h2 class="text-base font-medium">Disabled</h2>
    <Tabs.Root value="home">
        <Tabs.List aria-label="Availability">
            <Tabs.Trigger value="home">Home</Tabs.Trigger>
            <Tabs.Trigger value="settings" disabled>Settings</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="home">Settings are currently unavailable.</Tabs.Content>
    </Tabs.Root>
</section>
<section class="flex flex-col gap-2">
    <h2 class="text-base font-medium">Icons</h2>
    <Tabs.Root value="preview">
        <Tabs.List aria-label="Display mode">
            <Tabs.Trigger value="preview"><AppWindowIcon /> Preview</Tabs.Trigger>
            <Tabs.Trigger value="code"><CodeIcon /> Code</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="preview">Preview content.</Tabs.Content>
        <Tabs.Content value="code">Source code content.</Tabs.Content>
    </Tabs.Root>
</section>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Use Tab to focus the tab list and arrow keys to move between tabs. Disabled tabs cannot be selected."
>
    <div class="flex flex-col gap-6">
        <section class="flex flex-col gap-2">
            <h2 class="text-base font-medium">Default</h2>
            <Tabs.Root value="overview" class="w-full max-w-sm">
                <Tabs.List aria-label="Project sections">
                    <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
                    <Tabs.Trigger value="analytics">Analytics</Tabs.Trigger>
                    <Tabs.Trigger value="reports">Reports</Tabs.Trigger>
                    <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
                </Tabs.List>
                <Tabs.Content value="overview">
                    <Card.Root>
                        <Card.Header>
                            <Card.Title>Overview</Card.Title>
                            <Card.Description>View your project activity.</Card.Description>
                        </Card.Header>
                        <Card.Content>There are 12 active projects.</Card.Content>
                    </Card.Root>
                </Tabs.Content>
                <Tabs.Content value="analytics">
                    <Card.Root>
                        <Card.Header>
                            <Card.Title>Analytics</Card.Title>
                            <Card.Description>Track project performance.</Card.Description>
                        </Card.Header>
                        <Card.Content>Page views increased this month.</Card.Content>
                    </Card.Root>
                </Tabs.Content>
                <Tabs.Content value="reports">
                    <Card.Root><Card.Header><Card.Title>Reports</Card.Title><Card.Description>View your project reports.</Card.Description></Card.Header><Card.Content>Your reports are ready.</Card.Content></Card.Root>
                </Tabs.Content>
                <Tabs.Content value="settings">
                    <Card.Root><Card.Header><Card.Title>Settings</Card.Title><Card.Description>Manage your preferences.</Card.Description></Card.Header><Card.Content>Configure your project settings.</Card.Content></Card.Root>
                </Tabs.Content>
            </Tabs.Root>
        </section>
        <section class="flex flex-col gap-2">
            <h2 class="text-base font-medium">Line</h2>
            <Tabs.Root value="overview">
                <Tabs.List variant="line" aria-label="Reports">
                    <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
                    <Tabs.Trigger value="analytics">Analytics</Tabs.Trigger>
                    <Tabs.Trigger value="reports">Reports</Tabs.Trigger>
                </Tabs.List>
                <Tabs.Content value="overview">Overview of your reports.</Tabs.Content>
                <Tabs.Content value="analytics">Track your report activity.</Tabs.Content>
                <Tabs.Content value="reports">Your reports are ready to view.</Tabs.Content>
            </Tabs.Root>
        </section>
        <section class="flex flex-col gap-2">
            <h2 class="text-base font-medium">Vertical</h2>
            <Tabs.Root value="account" orientation="vertical">
                <Tabs.List aria-label="Settings">
                    <Tabs.Trigger value="account">Account</Tabs.Trigger>
                    <Tabs.Trigger value="password">Password</Tabs.Trigger>
                </Tabs.List>
                <Tabs.Content value="account">Manage your account.</Tabs.Content>
                <Tabs.Content value="password">Manage your password.</Tabs.Content>
            </Tabs.Root>
        </section>
        <section class="flex flex-col gap-2">
            <h2 class="text-base font-medium">Disabled</h2>
            <Tabs.Root value="home">
                <Tabs.List aria-label="Availability">
                    <Tabs.Trigger value="home">Home</Tabs.Trigger>
                    <Tabs.Trigger value="settings" disabled>Settings</Tabs.Trigger>
                </Tabs.List>
                <Tabs.Content value="home">Settings are currently unavailable.</Tabs.Content>
            </Tabs.Root>
        </section>
        <section class="flex flex-col gap-2">
            <h2 class="text-base font-medium">Icons</h2>
            <Tabs.Root value="preview">
                <Tabs.List aria-label="Display mode">
                    <Tabs.Trigger value="preview"><AppWindowIcon /> Preview</Tabs.Trigger>
                    <Tabs.Trigger value="code"><CodeIcon /> Code</Tabs.Trigger>
                </Tabs.List>
                <Tabs.Content value="preview">Preview content.</Tabs.Content>
                <Tabs.Content value="code">Source code content.</Tabs.Content>
            </Tabs.Root>
        </section>
    </div>
</Showcase>
