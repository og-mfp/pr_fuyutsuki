<script lang="ts">
    import ArrowDown from '@lucide/svelte/icons/arrow-down';
    import ArrowUp from '@lucide/svelte/icons/arrow-up';
    import Calendar from '@lucide/svelte/icons/calendar';
    import Check from '@lucide/svelte/icons/check';
    import ChevronDown from '@lucide/svelte/icons/chevron-down';
    import ChevronLeft from '@lucide/svelte/icons/chevron-left';
    import ChevronRight from '@lucide/svelte/icons/chevron-right';
    import CircleAlert from '@lucide/svelte/icons/circle-alert';
    import CircleCheck from '@lucide/svelte/icons/circle-check';
    import CircleHelp from '@lucide/svelte/icons/circle-help';
    import Clock from '@lucide/svelte/icons/clock';
    import Copy from '@lucide/svelte/icons/copy';
    import Eye from '@lucide/svelte/icons/eye';
    import EyeOff from '@lucide/svelte/icons/eye-off';
    import FileText from '@lucide/svelte/icons/file-text';
    import Folder from '@lucide/svelte/icons/folder';
    import Info from '@lucide/svelte/icons/info';
    import KeyRound from '@lucide/svelte/icons/key-round';
    import LayoutGrid from '@lucide/svelte/icons/layout-grid';
    import LockKeyhole from '@lucide/svelte/icons/lock-keyhole';
    import LogOut from '@lucide/svelte/icons/log-out';
    import Menu from '@lucide/svelte/icons/menu';
    import Monitor from '@lucide/svelte/icons/monitor';
    import Moon from '@lucide/svelte/icons/moon';
    import Search from '@lucide/svelte/icons/search';
    import Settings from '@lucide/svelte/icons/settings';
    import ShieldCheck from '@lucide/svelte/icons/shield-check';
    import Sun from '@lucide/svelte/icons/sun';
    import Table from '@lucide/svelte/icons/table';
    import Trash2 from '@lucide/svelte/icons/trash-2';
    import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
    import Upload from '@lucide/svelte/icons/upload';
    import Users from '@lucide/svelte/icons/users';
    import X from '@lucide/svelte/icons/x';
    import { Input } from '@/components/ui/input';

    const icons = [
        ['arrow-down', ArrowDown], ['arrow-up', ArrowUp], ['calendar', Calendar],
        ['check', Check], ['chevron-down', ChevronDown], ['chevron-left', ChevronLeft],
        ['chevron-right', ChevronRight], ['circle-alert', CircleAlert], ['circle-check', CircleCheck],
        ['circle-help', CircleHelp], ['clock', Clock], ['copy', Copy], ['eye', Eye],
        ['eye-off', EyeOff], ['file-text', FileText], ['folder', Folder], ['info', Info],
        ['key-round', KeyRound], ['layout-grid', LayoutGrid], ['lock-keyhole', LockKeyhole],
        ['log-out', LogOut], ['menu', Menu], ['monitor', Monitor], ['moon', Moon],
        ['search', Search], ['settings', Settings], ['shield-check', ShieldCheck], ['sun', Sun],
        ['table', Table], ['trash-2', Trash2], ['triangle-alert', TriangleAlert],
        ['upload', Upload], ['users', Users], ['x', X],
    ] as const;
    let search = $state('');
    const filteredIcons = $derived(icons.filter(([name]) => name.includes(search.trim().toLowerCase())));
</script>

<div class="flex flex-col gap-6">
    <p class="text-muted-foreground">A selection of Lucide icons used by the app. Import icons from <code>@lucide/svelte/icons/&#123;name&#125;</code>.</p>
    <Input aria-label="Search icons" type="search" bind:value={search} placeholder="Search icons" class="max-w-sm" />
    <p role="status" class="text-sm text-muted-foreground">Showing {filteredIcons.length} of {icons.length} icons.</p>
    <section aria-label="Icons" class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {#each filteredIcons as [name, Icon] (name)}
            <div class="flex min-h-24 flex-col items-center justify-center gap-2 rounded-lg border p-3 text-center">
                <Icon aria-hidden="true" class="size-5" />
                <code class="text-xs">{name}</code>
            </div>
        {:else}
            <p role="status" class="col-span-full text-muted-foreground">No icons found.</p>
        {/each}
    </section>
</div>
