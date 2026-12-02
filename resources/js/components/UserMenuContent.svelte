<script lang="ts">
    import { Link, router } from '@inertiajs/svelte';
    import ChevronRight from '@lucide/svelte/icons/chevron-right';
    import * as Collapsible from '@/components/ui/collapsible';
    import Palette from '@lucide/svelte/icons/palette';
    import LogOut from '@lucide/svelte/icons/log-out';
    import Settings from '@lucide/svelte/icons/settings';
    import {
        DropdownMenuGroup,
        DropdownMenuItem,
        DropdownMenuLabel,
        DropdownMenuRadioGroup,
        DropdownMenuRadioItem,
        DropdownMenuSeparator,
    } from '@/components/ui/dropdown-menu';
    import UserInfo from '@/components/UserInfo.svelte';
    import { themeState } from '@/lib/theme.svelte';
    import { toUrl } from '@/lib/utils';
    import { logout } from '@/routes';
    import { edit } from '@/routes/profile';
    import type { Appearance, User } from '@/types';

    let {
        user,
        followActiveChild = false,
    }: {
        user: User;
        followActiveChild?: boolean;
    } = $props();

    const { appearance, updateAppearance } = themeState();
</script>

<DropdownMenuLabel class="p-0 font-normal">
    <div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
        <UserInfo {user} showEmail={true} />
    </div>
</DropdownMenuLabel>
<DropdownMenuSeparator />
<DropdownMenuGroup>
    <DropdownMenuItem>
        {#snippet child({ props })}
            <Link
                {...props}
                href={toUrl(edit())}
                prefetch
            >
                <Settings class="mr-2 h-4 w-4" />
                Settings
            </Link>
        {/snippet}
    </DropdownMenuItem>
    <Collapsible.Root class="group/theme rounded-md has-[[data-slot=collapsible-content]:not([hidden])]:bg-accent has-[[data-slot=collapsible-content]:not([hidden])]:text-accent-foreground">
        <Collapsible.Trigger>
            {#snippet child({ props })}
                <DropdownMenuItem {...props} class={`group-has-[[data-slot=collapsible-content]:not([hidden])]/theme:focus:bg-transparent ${followActiveChild ? 'bg-accent text-accent-foreground' : ''}`} onSelect={(event) => event.preventDefault()}>
                    <Palette class="mr-2 h-4 w-4" />
                    Theme
                    <ChevronRight class="ml-auto transition-transform group-data-[state=open]/theme:rotate-90" />
                </DropdownMenuItem>
            {/snippet}
        </Collapsible.Trigger>
        <Collapsible.Content class="overflow-hidden motion-safe:data-[state=open]:animate-collapsible-down motion-safe:data-[state=closed]:animate-collapsible-up">
            <DropdownMenuRadioGroup class="mx-1 mb-1 p-1 [&_[data-state=checked]]:bg-[color-mix(in_oklch,var(--accent),var(--accent-foreground)_15%)] [&_[data-slot=dropdown-menu-radio-item]:hover]:bg-[color-mix(in_oklch,var(--accent),var(--accent-foreground)_15%)] [&_[data-slot=dropdown-menu-radio-item]:focus]:bg-[color-mix(in_oklch,var(--accent),var(--accent-foreground)_15%)]" value={appearance.value} onValueChange={(value) => updateAppearance(value as Appearance)}>
                <DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="dark">Dark</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="system">System</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
        </Collapsible.Content>
    </Collapsible.Root>
</DropdownMenuGroup>
<DropdownMenuSeparator />
<DropdownMenuItem class="w-full hover:bg-destructive/10 hover:text-destructive focus:bg-destructive/10 focus:text-destructive dark:hover:bg-destructive/20 dark:focus:bg-destructive/20" onSelect={() => router.flushAll()}>
    {#snippet child({ props })}
        <Link
            {...props}
            href={logout()}
            as="button"
            data-test="logout-button"
        >
            <LogOut class="mr-2 h-4 w-4 group-hover/dropdown-menu-item:!text-destructive group-focus/dropdown-menu-item:!text-destructive" />
            Log out
        </Link>
    {/snippet}
</DropdownMenuItem>
