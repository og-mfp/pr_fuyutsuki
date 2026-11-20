<script lang="ts">
    import ArrowLeft from '@lucide/svelte/icons/arrow-left';
    import ArrowRight from '@lucide/svelte/icons/arrow-right';
    import ArrowLeftRight from '@lucide/svelte/icons/arrow-left-right';
    import { Button } from '@/components/ui/button';
    import * as Select from '@/components/ui/select';
    import { Spinner } from '@/components/ui/spinner';

    type PaneIndex = 0 | 1;
    type PageOption = { label: string; path: string };

    let {
        index,
        position,
        canBack,
        canForward,
        onBack,
        onForward,
        path,
        title,
        source,
        loading,
        active,
        pageOptions,
        onSelect,
        onActivate,
        onReorder,
        onFrameLoad,
        onDragStart,
        onDragOver,
        onDrop,
    }: {
        index: PaneIndex;
        position: number;
        canBack: boolean;
        canForward: boolean;
        onBack: () => void;
        onForward: () => void;
        path: string;
        title: string;
        source: string;
        loading: boolean;
        active: boolean;
        pageOptions: PageOption[];
        onSelect: (path: string) => void;
        onActivate: () => void;
        onReorder: () => void;
        onFrameLoad: (frame: HTMLIFrameElement) => void;
        onDragStart: (event: DragEvent) => void;
        onDragOver: (event: DragEvent) => void;
        onDrop: (event: DragEvent) => void;
    } = $props();

    const options = $derived(pageOptions.some((option) => option.path === path)
        ? pageOptions
        : [{ path, label: `${title} · ${path}` }, ...pageOptions]);
    const label = $derived(`Window ${index === 0 ? 'A' : 'B'}`);
</script>

<section
    aria-label={label}
    style:order={position}
    aria-current={active ? 'true' : undefined}
    draggable="true"
    ondragstart={onDragStart}
    ondragover={onDragOver}
    ondrop={onDrop}
    class="flex min-h-[65vh] min-w-0 flex-col overflow-hidden rounded-lg border focus-within:border-primary {active ? 'border-primary ring-1 ring-primary' : 'border-border'} lg:min-h-0"
    onfocusin={onActivate}
    onpointerdown={onActivate}
>
    <header class="grid min-w-0 grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-2 border-b px-3 py-2">
        <span class="min-w-0 truncate text-sm font-medium" aria-live="polite">{label} · {title}</span>
        <Button variant="ghost" size="icon" aria-label={`Back in ${label}`} disabled={!canBack || loading} onclick={onBack}>
            <ArrowLeft aria-hidden="true" />
        </Button>
        <Button variant="ghost" size="icon" aria-label={`Forward in ${label}`} disabled={!canForward || loading} onclick={onForward}>
            <ArrowRight aria-hidden="true" />
        </Button>
        <Button variant="ghost" size="icon" aria-label={`Move ${label} to the other position`} onclick={onReorder}>
            <ArrowLeftRight aria-hidden="true" />
        </Button>
        <label for={`split-pane-${index}`} class="sr-only">{label}</label>
        <div class="col-span-4 min-w-0">
        <Select.Searchable
            id={`split-pane-${index}`}
            options={options.map((option) => ({ value: option.path, label: option.label }))}
            value={path}
            onValueChange={onSelect}
            disabled={loading}
            searchPlaceholder="Search pages"
            placeholder="Choose a page"
            class="min-w-0 focus-visible:ring-2 focus-visible:ring-ring"
        />
        </div>
    </header>
    <div role="region" aria-label={`${label} main view`} class="relative min-h-[55vh] flex-1 lg:min-h-0" aria-busy={loading}>
        <iframe
            id={`workspace-pane-${index}`}
            src={source}
            title={`${label}: ${title}`}
            class="absolute inset-0 h-full w-full border-0"
            onfocus={onActivate}
            onload={(event) => onFrameLoad(event.currentTarget as HTMLIFrameElement)}
        ></iframe>
        {#if loading}
            <div class="absolute inset-0 flex items-center justify-center bg-background">
                <Spinner class="size-7" aria-label={`Loading ${label}`} />
            </div>
        {/if}
    </div>
</section>
