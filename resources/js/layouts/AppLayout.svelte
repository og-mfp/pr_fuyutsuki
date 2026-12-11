<script lang="ts">
    import { onMount } from 'svelte';
    import { fly } from 'svelte/transition';

    import type { Snippet } from 'svelte';
    import { Button } from '@/components/ui/button';
    import { Badge } from '@/components/ui/badge';
    import WorkspacePane from '@/components/workspace/WorkspacePane.svelte';
    import { localUrl, paneIndexFor, recordNavigation, type PaneHistory } from '@/components/workspace/navigation';
    import AppLayout from '@/layouts/app/AppSidebarLayout.svelte';
    import type { BreadcrumbItem } from '@/types';
    import { page, Link, router } from '@inertiajs/svelte';
    import { appNavigation } from '@/lib/app-navigation';
    import { toUrl } from '@/lib/utils';
    import * as Dialog from '@/components/ui/dialog';
    import { buttonVariants } from '@/components/ui/button';

    let {
        breadcrumbs = [],
        children,
    }: {
        breadcrumbs?: BreadcrumbItem[];
        children?: Snippet;
    } = $props();
    let warningOpen = $state(Boolean(page.props.maintenanceWarning));
    type Pane = { path: string; source: string; title: string };
    const dashboardPath = '/dashboard';
    const storageKey = 'fuyutsuki.workspace-split';
    let splitMode = $state(false);
    let paneDisabled = $state(false);
    const splitEnabled = $derived((page.props.branding as { split_view_enabled?: boolean } | undefined)?.split_view_enabled === true && !paneDisabled);
    let wideScreen = $state(false);
    let closingSplit = $state(false);
    let activePane = $state<0 | 1>(0);
    let restored = $state(false);
    let panes = $state<Pane[]>([
        { path: dashboardPath, source: dashboardPath, title: 'Dashboard' },
        { path: dashboardPath, source: dashboardPath, title: 'Dashboard' },
    ]);
    let paneOrder = $state<[0 | 1, 0 | 1]>([0, 1]);
    let frameLoading = $state([true, true]);
    let visitLoading = $state([false, false]);
    let histories = $state<PaneHistory[]>([
        { entries: [dashboardPath], cursor: 0 },
        { entries: [dashboardPath], cursor: 0 },
    ]);
    let pendingHistory = $state<(number | null)[]>([null, null]);
    const pageOptions = $derived(
        appNavigation(page.props.auth.user).map((item) => ({
            label: item.title,
            path: toUrl(item.href),
        })),
    );
    const splitAnimationDuration = () =>
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220;

    function titleFor(path: string) {
        return pageOptions.find((option) => option.path === path)?.label ?? path;
    }

    function allowedPath(path: unknown): path is string {
        return localUrl(path, window.location.origin) !== null;
    }

    onMount(() => {
        const media = window.matchMedia('(min-width: 1024px)');
        const updateWideScreen = () => {
            if (wideScreen && !media.matches) {
                panes = panes.map((pane) => ({ ...pane, source: pane.path }));
                frameLoading = [true, true];
                visitLoading = [false, false];
                pendingHistory = [null, null];
            }
            wideScreen = media.matches;
        };
        updateWideScreen();
        media.addEventListener('change', updateWideScreen);
        return () => media.removeEventListener('change', updateWideScreen);
    });

    onMount(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
            if (saved && typeof saved === 'object') {
                splitMode = splitEnabled && saved.enabled === true;
                activePane = saved.activePane === 1 ? 1 : 0;
                if (saved.order?.[0] === 1 && saved.order?.[1] === 0) paneOrder = [1, 0];
                for (const index of [0, 1] as const) {
                    const path = allowedPath(saved.panes?.[index]) ? saved.panes[index] : dashboardPath;
                    panes[index] = { path, source: path, title: titleFor(path) };
                    const history = saved.histories?.[index];
                    histories[index] = history && Array.isArray(history.entries) && history.entries.length > 0 && history.entries.every(allowedPath) && Number.isInteger(history.cursor) && history.cursor >= 0 && history.cursor < history.entries.length && history.entries[history.cursor] === path
                        ? { entries: history.entries, cursor: history.cursor }
                        : { entries: [path], cursor: 0 };
                }
            }
        } catch {
            // Ignore unavailable or malformed browser storage.
        }
        restored = true;
    });

    onMount(() => {
        function onSidebarClick(event: MouseEvent) {
            if (!splitMode || !wideScreen || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            const target = event.target;
            if (!(target instanceof Element)) return;
            const link = target.closest<HTMLAnchorElement>('a[href]');
            if (!link || !link.closest('[data-slot="sidebar"]') || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
            const url = new URL(link.href, window.location.origin);
            if (url.origin !== window.location.origin) return;
            event.preventDefault();
            setPanePath(activePane, url.pathname + url.search + url.hash);
        }
        window.addEventListener('click', onSidebarClick, true);
        return () => window.removeEventListener('click', onSidebarClick, true);
    });

    onMount(() => {
        function onPaneNavigation(event: MessageEvent) {
            if (event.origin !== window.location.origin || !['workspace-pane-activate', 'workspace-pane-navigation', 'workspace-pane-loading'].includes(event.data?.type)) return;
            const paneIndex = paneIndexFor(event.data.pane);
            if (paneIndex === null) return;
            const frame = document.getElementById(event.data.pane) as HTMLIFrameElement | null;
            if (!frame || event.source !== frame.contentWindow) return;
            if (event.data.type === 'workspace-pane-activate') {
                activePane = paneIndex;
                return;
            }
            if (event.data.type === 'workspace-pane-loading') {
                if (typeof event.data.loading === 'boolean') {
                    visitLoading[paneIndex] = event.data.loading;
                    if (!event.data.loading) pendingHistory[paneIndex] = null;
                }
                return;
            }
            if (!allowedPath(event.data.path)) return;
            if (event.data.splitViewEnabled === false) {
                paneDisabled = true;
                splitMode = false;
                router.visit(event.data.path, { replace: true, onFinish: () => (paneDisabled = false) });
                return;
            }
            commitNavigation(paneIndex, event.data.path, typeof event.data.title === 'string' ? event.data.title : titleFor(event.data.path));
        }
        window.addEventListener('message', onPaneNavigation);
        return () => window.removeEventListener('message', onPaneNavigation);
    });

    $effect(() => {
        if (!splitEnabled) splitMode = false;
    });

    $effect(() => {
        if (!restored) return;
        try {
            localStorage.setItem(storageKey, JSON.stringify({
                enabled: splitMode,
                activePane,
                panes: panes.map((pane) => pane.path),
                order: paneOrder,
                histories,
            }));
        } catch {
            // Split mode remains usable when browser storage is unavailable.
        }
    });

    function openSplit() {
        if (!splitEnabled) return;
        frameLoading = [true, true];
        visitLoading = [false, false];
        const path = window.location.pathname + window.location.search + window.location.hash;
        panes[0] = { path, source: path, title: document.title };
        panes[1] = { path: dashboardPath, source: dashboardPath, title: 'Dashboard' };
        histories = panes.map((pane) => ({ entries: [pane.path], cursor: 0 }));
        pendingHistory = [null, null];
        activePane = 0;
        splitMode = true;
    }

    function closeSplit() {
        const path = panes[activePane].path;
        if (!allowedPath(path) || closingSplit) return;

        closingSplit = true;
        router.visit(path, {
            replace: true,
            preserveState: false,
            onSuccess: () => (splitMode = false),
            onFinish: () => (closingSplit = false),
        });
    }

    function setPanePath(index: 0 | 1, path: string) {
        if (!allowedPath(path) || frameLoading[index] || visitLoading[index]) return;
        if (panes[index].path === path) {
            activePane = index;
            return;
        }
        frameLoading[index] = true;
        visitLoading[index] = false;
        if (panes[index].source === path) {
            const frame = document.getElementById(`workspace-pane-${index}`) as HTMLIFrameElement | null;
            frame?.contentWindow?.location.replace(path);
        }
        panes[index] = { ...panes[index], source: path };
        activePane = index;
    }

    function commitNavigation(index: 0 | 1, path: string, title: string) {
        histories[index] = recordNavigation(histories[index], path, pendingHistory[index]);
        pendingHistory[index] = null;
        panes[index] = { ...panes[index], path, title };
    }

    function traversePane(index: 0 | 1, direction: -1 | 1) {
        if (frameLoading[index] || visitLoading[index] || pendingHistory[index] !== null) return;
        const target = histories[index].cursor + direction;
        const path = histories[index].entries[target];
        if (!allowedPath(path)) return;
        const frame = document.getElementById(`workspace-pane-${index}`);
        if (!(frame instanceof HTMLIFrameElement) || !frame.contentWindow) return;
        activePane = index;
        pendingHistory[index] = target;
        visitLoading[index] = true;
        frame.contentWindow.postMessage({ type: 'workspace-pane-visit', pane: frame.id, path }, window.location.origin);
    }

    function movePaneTo(source: 0 | 1, target: 0 | 1) {
        if (source === target) return;
        const order = [...paneOrder];
        const from = order.indexOf(source);
        const to = order.indexOf(target);
        order.splice(from, 1);
        order.splice(to, 0, source);
        paneOrder = order as [0 | 1, 0 | 1];
        activePane = source;
    }

    function dropPane(event: DragEvent, target: 0 | 1) {
        event.preventDefault();
        const source = event.dataTransfer?.getData('text/plain');
        if (source === '0' || source === '1') movePaneTo(Number(source) as 0 | 1, target);
    }

    function onFrameLoad(index: 0 | 1, frame: HTMLIFrameElement) {
        frameLoading[index] = false;
        try {
            const location = frame.contentWindow?.location;
            const path = location && localUrl(location.pathname + location.search + location.hash, window.location.origin);
            if (path && location?.origin === window.location.origin) commitNavigation(index, path, frame.contentDocument?.title || titleFor(path));
        } catch {
            // The frame remains usable if a future route redirects off origin.
        }
    }
</script>

<AppLayout breadcrumbs={breadcrumbs} workspaceMode={splitEnabled && splitMode && wideScreen}>
    {#snippet headerActions()}
        {#if splitEnabled && splitMode && wideScreen}
            <Button variant="outline" size="sm" onclick={closeSplit} disabled={closingSplit}>Close split view <Badge variant="secondary">ALPHA</Badge></Button>
        {:else if splitEnabled}
            <Button variant="outline" size="sm" onclick={openSplit} class="hidden lg:inline-flex">Open split view <Badge variant="secondary">ALPHA</Badge></Button>
        {/if}
    {/snippet}
    {#if splitEnabled && splitMode && wideScreen}
        <div
            data-slot="workspace-main"
            role="region"
            aria-label="Split workspace main view"
            in:fly={{ y: 14, duration: splitAnimationDuration() }}
            class="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-muted/30 px-3 pb-3"
        >
            <div class="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-2 lg:grid-rows-1">
                {#each [0, 1] as index (index)}
                    {@const paneIndex = index as 0 | 1}
                    {@const pane = panes[paneIndex]}
                    <WorkspacePane
                        index={paneIndex}
                        position={paneOrder.indexOf(paneIndex)}
                        path={pane.path}
                        title={pane.title}
                        source={pane.source}
                        loading={frameLoading[paneIndex] || visitLoading[paneIndex]}
                        active={activePane === paneIndex}
                        {pageOptions}
                        canBack={histories[paneIndex].cursor > 0}
                        canForward={histories[paneIndex].cursor < histories[paneIndex].entries.length - 1}
                        onBack={() => traversePane(paneIndex, -1)}
                        onForward={() => traversePane(paneIndex, 1)}
                        onSelect={(path) => setPanePath(paneIndex, path)}
                        onActivate={() => (activePane = paneIndex)}
                        onReorder={() => movePaneTo(paneIndex, paneIndex === 0 ? 1 : 0)}
                        onFrameLoad={(frame) => onFrameLoad(paneIndex, frame)}
                        onDragStart={(event) => {
                            event.dataTransfer?.setData('text/plain', String(paneIndex));
                            if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
                        }}
                        onDragOver={(event) => event.preventDefault()}
                        onDrop={(event) => dropPane(event, paneIndex)}
                    />
                {/each}
            </div>
        </div>
    {:else}
        {@render children?.()}
    {/if}
</AppLayout>

<Dialog.Root bind:open={warningOpen}>
    <Dialog.Content>
        <Dialog.Header>
            <Dialog.Title>Maintenance records need attention</Dialog.Title>
            <Dialog.Description>Maintenance state is inconsistent and has not been acknowledged. Review the observed state and record an explanation on the System health &amp; maintenance page.</Dialog.Description>
        </Dialog.Header>
        <Dialog.Footer>
            <Dialog.Close class={buttonVariants({ variant: 'outline' })}>Close</Dialog.Close>
            <Link href="/admin/maintenance" class={buttonVariants()} onclick={() => (warningOpen = false)}>Review maintenance</Link>
        </Dialog.Footer>
    </Dialog.Content>
</Dialog.Root>
