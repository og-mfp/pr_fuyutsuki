<script module lang="ts">
    import { dashboard } from '@/routes';
    export const layout = { breadcrumbs: [{ title: 'Dashboard', href: dashboard() }] };
</script>

<script lang="ts">
    import { page, router } from '@inertiajs/svelte';
    import { tick } from 'svelte';
    import { dashboardWidgetComponents } from '@/components/features/dashboard/widgets';
    import AppHead from '@/components/AppHead.svelte';
    import PageHeader from '@/components/shared/PageHeader.svelte';
    import { Button } from '@/components/ui/button';
    import { Input } from '@/components/ui/input';
    import * as Card from '@/components/ui/card';

    type Widget = { id: string; label: string; description: string; data: unknown };
    type WidgetSize = '3x4' | '6x2';
    let { widgets = [], layout = [], sizes = {} }: { widgets: Widget[]; layout: string[]; sizes: Record<string, WidgetSize> } = $props();
    let editing = $state(false);
    let saving = $state(false);
    let draft = $state<string[]>([]);
    let draftSizes = $state<Record<string, WidgetSize>>({});
    let search = $state('');
    let errors = $state<string[]>([]);
    let announcement = $state('');
    let editButton: HTMLButtonElement | null = $state(null);
    let saveButton: HTMLButtonElement | null = $state(null);
    let dashboardMain: HTMLElement;

    async function focusWidgetAction(action: 'add' | 'remove', id: string) {
        await tick();
        const buttons = dashboardMain.querySelectorAll<HTMLButtonElement>(`button[data-widget-action="${action}"]`);
        [...buttons].find((button) => button.dataset.widgetId === id)?.focus();
    }

    async function finishEditing(message: string) {
        editing = false;
        errors = [];
        announcement = message;
        await tick();
        editButton?.focus();
    }
    const selected = $derived(editing ? draft : layout);
    const visibleWidgets = $derived(selected.map((id) => widgets.find((widget) => widget.id === id)).filter((widget): widget is Widget => widget !== undefined));
    const availableWidgets = $derived(widgets.filter((widget) => !draft.includes(widget.id)));
    const filteredWidgets = $derived(availableWidgets.filter((widget) => `${widget.label} ${widget.description}`.toLowerCase().includes(search.trim().toLowerCase())));

    async function startEditing() {
        draft = [...layout];
        draftSizes = { ...sizes };
        search = '';
        errors = [];
        announcement = '';
        editing = true;
        await tick();
        saveButton?.focus();
    }
    async function add(widget: Widget) {
        draft = [...draft, widget.id];
        announcement = `${widget.label} added.`;
        await focusWidgetAction('remove', widget.id);
    }
    async function remove(widget: Widget) {
        draft = draft.filter((id) => id !== widget.id);
        delete draftSizes[widget.id];
        search = '';
        announcement = `${widget.label} removed.`;
        await focusWidgetAction('add', widget.id);
    }
    function move(widget: Widget, direction: -1 | 1) {
        const index = draft.indexOf(widget.id);
        const target = index + direction;
        if (index < 0 || target < 0 || target >= draft.length) return;
        const next = [...draft];
        [next[index], next[target]] = [next[target], next[index]];
        draft = next;
        announcement = `${widget.label} moved to position ${target + 1} of ${draft.length}.`;
    }
    function save() {
        errors = [];
        saving = true;
        const selectedSizes = Object.fromEntries(draft.filter((id) => draftSizes[id]).map((id) => [id, draftSizes[id]]));
        router.put('/dashboard', { widgets: [...draft], sizes: selectedSizes }, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => { void finishEditing('Dashboard saved.'); },
            onError: (validationErrors) => { errors = Object.values(validationErrors); },
            onHttpException: () => { errors = ['The dashboard could not be saved. Please try again.']; return false; },
            onNetworkError: () => { errors = ['The dashboard could not be saved. Check your connection and try again.']; return false; },
            onFinish: () => { saving = false; },
        });
    }
</script>

<AppHead title="Dashboard" />
<main bind:this={dashboardMain} class="space-y-6 p-4 md:p-6">
    <PageHeader title={`Welcome, ${page.props.auth.user.name}.`} description="pr_fuyutsuki" />
    <div class="flex flex-wrap gap-2">
        {#if editing}
            <Button bind:ref={saveButton} onclick={save} disabled={saving}>{saving ? 'Saving…' : 'Save dashboard'}</Button>
            <Button variant="outline" disabled={saving} onclick={() => finishEditing('Changes discarded.')}>Cancel</Button>
        {:else}
            <Button bind:ref={editButton} variant="outline" onclick={startEditing}>Edit dashboard</Button>
        {/if}
    </div>
    <p class="sr-only" aria-live="polite">{announcement}</p>
    {#if errors.length}
        <div role="alert" class="text-destructive">
            <p>Could not save your dashboard:</p>
            <ul class="list-inside list-disc">{#each errors as error}<li>{error}</li>{/each}</ul>
        </div>
    {/if}
    {#if visibleWidgets.length === 0}
        <p class="text-muted-foreground">Your dashboard is empty. {editing ? 'Add a widget below.' : 'Select Edit dashboard to add widgets.'}</p>
    {:else}
        <div class="grid gap-4 md:grid-cols-6">
            {#each visibleWidgets as widget, index (widget.id)}
                <Card.Root class={(editing ? draftSizes[widget.id] : sizes[widget.id]) === '6x2' ? 'md:col-span-6 md:aspect-[6/2]' : 'md:col-span-3 md:aspect-[3/4]'}>
                    <Card.Header><Card.Title>{widget.label}</Card.Title><Card.Description>{widget.description}</Card.Description></Card.Header>
                    <Card.Content class="space-y-3">
                        {#if dashboardWidgetComponents[widget.id]}
                            {@const WidgetContent = dashboardWidgetComponents[widget.id]}
                            <WidgetContent data={widget.data} />
                        {:else}
                            <p class="text-muted-foreground">This widget is not supported by this version of the dashboard.</p>
                        {/if}
                        {#if editing}
                            <label class="flex items-center gap-2 text-sm">
                                <span>Size for {widget.label}</span>
                                <select class="rounded-md border bg-background px-2 py-1" disabled={saving} value={draftSizes[widget.id] ?? '3x4'} onchange={(event) => { draftSizes[widget.id] = event.currentTarget.value as WidgetSize; }}>
                                    <option value="3x4">3 × 4</option>
                                    <option value="6x2">6 × 2</option>
                                </select>
                            </label>
                            <div class="flex flex-wrap gap-2" role="group" aria-label={`Actions for ${widget.label}`}>
                                <Button variant="outline" size="sm" disabled={saving || index === 0} aria-label={`Move ${widget.label} up`} onclick={() => move(widget, -1)}>Move up</Button>
                                <Button variant="outline" size="sm" disabled={saving || index === visibleWidgets.length - 1} aria-label={`Move ${widget.label} down`} onclick={() => move(widget, 1)}>Move down</Button>
                                <Button variant="outline" size="sm" disabled={saving} data-widget-action="remove" data-widget-id={widget.id} aria-label={`Remove ${widget.label}`} onclick={() => remove(widget)}>Remove</Button>
                            </div>
                        {/if}
                    </Card.Content>
                </Card.Root>
            {/each}
        </div>
    {/if}
    {#if editing}
        <section aria-labelledby="available-widgets" class="space-y-3">
            <h2 id="available-widgets" class="text-lg font-semibold">Available widgets</h2>
            <label class="block space-y-1 text-sm"><span>Search widget templates</span><Input type="search" bind:value={search} placeholder="Search templates" /></label>
            {#if availableWidgets.length === 0}
                <p class="text-muted-foreground">All available widgets have been added.</p>
            {:else if filteredWidgets.length === 0}
                <p class="text-muted-foreground">No widget templates match your search.</p>
            {:else}
                <ul class="space-y-2">
                    {#each filteredWidgets as widget (widget.id)}
                        <li class="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
                            <div><p class="font-medium">{widget.label}</p><p class="text-muted-foreground text-sm">{widget.description}</p></div>
                            <Button variant="outline" size="sm" disabled={saving} data-widget-action="add" data-widget-id={widget.id} aria-label={`Add ${widget.label}`} onclick={() => add(widget)}>Add</Button>
                        </li>
                    {/each}
                </ul>
            {/if}
        </section>
    {/if}
</main>
