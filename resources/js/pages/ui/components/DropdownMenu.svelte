<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Dropdown Menu", href: "/admin/ui/dropdown-menu" }] };
</script>

<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as DropdownMenu from '@/components/ui/dropdown-menu';
    let action = $state('None');
    let notifications = $state(true);

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import { Button } from '@/components/ui/button';
    import * as DropdownMenu from '@/components/ui/dropdown-menu';
    let action = $state('None');
    let notifications = $state(true);
<\x2fscript>

<div class="flex flex-col gap-4">
    <DropdownMenu.Root>
        <DropdownMenu.Trigger>
            {#snippet child({ props })}<Button {...props} variant="outline">
                    Open actions
                </Button>{/snippet}
        </DropdownMenu.Trigger><DropdownMenu.Content>
            <DropdownMenu.Group>
                <DropdownMenu.Label>
                    Actions
                </DropdownMenu.Label><DropdownMenu.Item
                    onSelect={() => (action = 'Profile')}
                >
                    Profile
                </DropdownMenu.Item><DropdownMenu.Item
                    onSelect={() => (action = 'Settings')}
                >
                    Settings
                </DropdownMenu.Item><DropdownMenu.Item disabled>
                    Unavailable
                </DropdownMenu.Item>
            </DropdownMenu.Group><DropdownMenu.Separator
            /><DropdownMenu.CheckboxItem bind:checked={notifications}>
                Notifications
            </DropdownMenu.CheckboxItem>
        </DropdownMenu.Content>
    </DropdownMenu.Root>
    <p role="status">
        Action: {action}. Notifications: {notifications ? 'on' : 'off'}.
    </p>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Open with Enter or ArrowDown. Move with arrow keys, activate with Enter, close with Escape. Disabled actions cannot be selected."
>
    <div class="flex flex-col gap-4">
        <DropdownMenu.Root>
            <DropdownMenu.Trigger>
                {#snippet child({ props })}<Button {...props} variant="outline">
                        Open actions
                    </Button>{/snippet}
            </DropdownMenu.Trigger><DropdownMenu.Content>
                <DropdownMenu.Group>
                    <DropdownMenu.Label>
                        Actions
                    </DropdownMenu.Label><DropdownMenu.Item
                        onSelect={() => (action = 'Profile')}
                    >
                        Profile
                    </DropdownMenu.Item><DropdownMenu.Item
                        onSelect={() => (action = 'Settings')}
                    >
                        Settings
                    </DropdownMenu.Item><DropdownMenu.Item disabled>
                        Unavailable
                    </DropdownMenu.Item>
                </DropdownMenu.Group><DropdownMenu.Separator
                /><DropdownMenu.CheckboxItem bind:checked={notifications}>
                    Notifications
                </DropdownMenu.CheckboxItem>
            </DropdownMenu.Content>
        </DropdownMenu.Root>
        <p role="status">
            Action: {action}. Notifications: {notifications ? 'on' : 'off'}.
        </p>
    </div>
</Showcase>
