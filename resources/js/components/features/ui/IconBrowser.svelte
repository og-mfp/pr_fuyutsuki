<script lang="ts">
    import AppWindow from '@lucide/svelte/icons/app-window';
    import ArrowDown from '@lucide/svelte/icons/arrow-down';
    import ArrowDownUp from '@lucide/svelte/icons/arrow-down-up';
    import ArrowLeftRight from '@lucide/svelte/icons/arrow-left-right';
    import ArrowUp from '@lucide/svelte/icons/arrow-up';
    import Bluetooth from '@lucide/svelte/icons/bluetooth';
    import BookOpen from '@lucide/svelte/icons/book-open';
    import Calendar from '@lucide/svelte/icons/calendar';
    import Check from '@lucide/svelte/icons/check';
    import ChevronDown from '@lucide/svelte/icons/chevron-down';
    import ChevronLeft from '@lucide/svelte/icons/chevron-left';
    import ChevronRight from '@lucide/svelte/icons/chevron-right';
    import ChevronUp from '@lucide/svelte/icons/chevron-up';
    import ChevronsLeft from '@lucide/svelte/icons/chevrons-left';
    import ChevronsRight from '@lucide/svelte/icons/chevrons-right';
    import ChevronsUpDown from '@lucide/svelte/icons/chevrons-up-down';
    import Circle from '@lucide/svelte/icons/circle';
    import CircleAlert from '@lucide/svelte/icons/circle-alert';
    import CircleCheck from '@lucide/svelte/icons/circle-check';
    import CircleHelp from '@lucide/svelte/icons/circle-help';
    import Clock from '@lucide/svelte/icons/clock';
    import Code from '@lucide/svelte/icons/code';
    import Copy from '@lucide/svelte/icons/copy';
    import Eye from '@lucide/svelte/icons/eye';
    import EyeOff from '@lucide/svelte/icons/eye-off';
    import FileCode from '@lucide/svelte/icons/file-code';
    import FileText from '@lucide/svelte/icons/file-text';
    import FileWarning from '@lucide/svelte/icons/file-warning';
    import Folder from '@lucide/svelte/icons/folder';
    import GalleryVerticalEnd from '@lucide/svelte/icons/gallery-vertical-end';
    import Image from '@lucide/svelte/icons/image';
    import Info from '@lucide/svelte/icons/info';
    import KeyRound from '@lucide/svelte/icons/key-round';
    import LayoutGrid from '@lucide/svelte/icons/layout-grid';
    import Loader2 from '@lucide/svelte/icons/loader-2';
    import LockKeyhole from '@lucide/svelte/icons/lock-keyhole';
    import LogOut from '@lucide/svelte/icons/log-out';
    import Menu from '@lucide/svelte/icons/menu';
    import Minus from '@lucide/svelte/icons/minus';
    import Monitor from '@lucide/svelte/icons/monitor';
    import Moon from '@lucide/svelte/icons/moon';
    import MoreHorizontal from '@lucide/svelte/icons/more-horizontal';
    import OctagonX from '@lucide/svelte/icons/octagon-x';
    import PanelLeft from '@lucide/svelte/icons/panel-left';
    import RefreshCw from '@lucide/svelte/icons/refresh-cw';
    import ScanLine from '@lucide/svelte/icons/scan-line';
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
    import Save from '@lucide/svelte/icons/save';
    import { Input } from '@/components/ui/input';

    const icons = [
        ['app-window', AppWindow], ['arrow-down', ArrowDown], ['arrow-down-up', ArrowDownUp],
        ['arrow-left-right', ArrowLeftRight], ['arrow-up', ArrowUp], ['bluetooth', Bluetooth],
        ['book-open', BookOpen], ['calendar', Calendar], ['check', Check], ['chevron-down', ChevronDown],
        ['chevron-left', ChevronLeft], ['chevron-right', ChevronRight], ['chevron-up', ChevronUp],
        ['chevrons-left', ChevronsLeft], ['chevrons-right', ChevronsRight], ['chevrons-up-down', ChevronsUpDown],
        ['circle', Circle], ['circle-alert', CircleAlert], ['circle-check', CircleCheck], ['circle-help', CircleHelp],
        ['clock', Clock], ['code', Code], ['copy', Copy], ['eye', Eye], ['eye-off', EyeOff],
        ['file-code', FileCode], ['file-text', FileText], ['file-warning', FileWarning], ['folder', Folder],
        ['gallery-vertical-end', GalleryVerticalEnd], ['image', Image], ['info', Info], ['key-round', KeyRound],
        ['layout-grid', LayoutGrid], ['loader-2', Loader2], ['lock-keyhole', LockKeyhole], ['log-out', LogOut],
        ['menu', Menu], ['minus', Minus], ['monitor', Monitor], ['moon', Moon], ['more-horizontal', MoreHorizontal],
        ['octagon-x', OctagonX], ['panel-left', PanelLeft], ['refresh-cw', RefreshCw], ['scan-line', ScanLine],
        ['save', Save], ['search', Search], ['settings', Settings], ['shield-check', ShieldCheck], ['sun', Sun],
        ['table', Table], ['trash-2', Trash2], ['triangle-alert', TriangleAlert], ['upload', Upload],
        ['users', Users], ['x', X],
    ] as const;
    let search = $state('');
    const filteredIcons = $derived(icons.filter(([name]) => name.includes(search.trim().toLowerCase())));
</script>

<div class="flex flex-col gap-6">
    <p class="text-muted-foreground">Distinct Lucide icons currently imported across the app. Import icons from <code>@lucide/svelte/icons/&#123;name&#125;</code>.</p>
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
