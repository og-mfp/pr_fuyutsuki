<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: 'Finance', href: '/finance' }] };
</script>
<script lang="ts">
    import { page, router } from '@inertiajs/svelte';
    import { untrack } from 'svelte';
    import { columnVisibilityFeature, createTable, tableFeatures, type ColumnDef } from '@tanstack/svelte-table';
    import DataTable from '@/components/shared/DataTable.svelte';
    import DatePickerInput from '@/components/shared/DatePickerInput.svelte';
    import * as Card from '@/components/ui/card';
    import * as Dialog from '@/components/ui/dialog';
    import * as Select from '@/components/ui/select';
    import { Label } from '@/components/ui/label';
    import AppHead from '@/components/AppHead.svelte';
    import { Button } from '@/components/ui/button';
    import { Input } from '@/components/ui/input';
    import { can } from '@/lib/can';
    import { formatDate } from '@/lib/date-format';
    type Entry = { id: number; date: string; type: 'income' | 'expense'; description: string; amount_cents: number };
    let { entries, period, date, start, end, summary, search, number_format, currency }: { entries: { data: Entry[]; current_page: number; last_page: number; per_page: number; total: number }; period: string; date: string; start: string; end: string; summary: { income: number; expense: number }; search: string; number_format: string; currency: string } = $props();
    let selectedPeriod = $state(untrack(() => period));
    let selectedDate = $state(untrack(() => date));
    let editing = $state<number | null>(null);
    let formOpen = $state(false);
    let form = $state({ date: untrack(() => date), type: 'income', description: '', amount: '' });
    let errors = $state<Record<string, string>>({});
    const abilities = $derived(page.props.auth.user.permissions);
    const dateFormat = $derived((page.props.auth.user.localization as { date_format: string }).date_format);
    const max = $derived(Math.max(summary.income, summary.expense, 1));
    const exportQuery = $derived(new URLSearchParams({ period, date }).toString());
    const returnQuery = $derived(new URLSearchParams({ period, date, search, per_page: String(entries.per_page) }).toString());
    function formatAmount(cents: number) {
        const separators = number_format === '1.234,56' ? ['.', ','] : number_format === '1 234,56' ? [' ', ','] : [',', '.'];
        return (cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/[,.]/g, (character) => character === ',' ? separators[0] : separators[1]) + ' ' + currency;
    }
    const features = tableFeatures({ columnVisibilityFeature });
    const columns: ColumnDef<typeof features, Entry>[] = [
        { accessorKey: 'date', header: 'Date' },
        { accessorKey: 'type', header: 'Type' },
        { accessorKey: 'description', header: 'Description' },
        { accessorKey: 'amount_cents', header: 'Amount' },
        { id: 'actions', header: 'Actions', enableHiding: false },
    ];
    const table = createTable({ features, columns, get data() { return entries.data; }, getRowId: (row) => String(row.id) });
    function visitEntries(page: number, perPage = entries.per_page, searchValue = search) {
        router.get('/finance', { period, date, search: searchValue, page, per_page: perPage }, { preserveState: true, preserveScroll: true });
    }
    function resetForm() {
        formOpen = false;
        editing = null;
        form = { date, type: 'income', description: '', amount: '' };
        errors = {};
    }
    function submit() {
        const options = { onError: (e: Record<string, string>) => { errors = e; }, onSuccess: resetForm };
        if (editing === null) router.post(`/finance?${returnQuery}`, form, options);
        else router.put(`/finance/${editing}?${returnQuery}`, form, options);
    }
    function edit(entry: Entry) {
        errors = {};
        editing = entry.id;
        formOpen = true;
        form = { date: entry.date, type: entry.type, description: entry.description, amount: (entry.amount_cents / 100).toFixed(2) };
    }
</script>
<AppHead title="Finance" />
<div class="space-y-6 p-4">
    <h1 class="text-2xl font-semibold">Finance</h1>
    <section aria-labelledby="summary-title">
        <Card.Root>
            <Card.Header>
                <Card.Title><h2 id="summary-title" class="text-xl font-semibold">Summary: {formatDate(start, dateFormat)} to {formatDate(end, dateFormat)}</h2></Card.Title>
                <Card.Description>Income and expenses for the selected period. Table search does not change these totals.</Card.Description>
            </Card.Header>
            <Card.Content class="space-y-6">
                <div class="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(12rem,0.5fr)] md:items-center">
                    <div>
                        <p class="mb-3 text-sm font-medium">Income vs. expenses</p>
                        <div role="img" aria-label={`Income ${formatAmount(summary.income)}, expenses ${formatAmount(summary.expense)}. Columns share the same scale.`}>
                            <div class="grid grid-cols-2 gap-4 border-b px-4 sm:px-10" aria-hidden="true">
                                <div class="flex h-44 items-end justify-center"><div class="w-full max-w-24 rounded-t-md bg-emerald-600" style:height={`${summary.income / max * 100}%`}></div></div>
                                <div class="flex h-44 items-end justify-center"><div class="w-full max-w-24 rounded-t-md bg-rose-600" style:height={`${summary.expense / max * 100}%`}></div></div>
                            </div>
                            <div class="grid grid-cols-2 gap-4 pt-3 text-center text-sm" aria-hidden="true">
                                <div><p class="font-medium">Income</p><p class="text-muted-foreground">{formatAmount(summary.income)}</p></div>
                                <div><p class="font-medium">Expenses</p><p class="text-muted-foreground">{formatAmount(summary.expense)}</p></div>
                            </div>
                        </div>
                    </div>
                    <div class="rounded-lg border bg-muted/40 p-4">
                        <p class="text-sm text-muted-foreground">Balance</p>
                        <p class="mt-1 text-2xl font-semibold tabular-nums">{formatAmount(summary.income - summary.expense)}</p>
                        <p class="mt-2 text-sm text-muted-foreground">Income minus expenses for this period.</p>
                    </div>
                </div>
                {#if can(abilities, 'finance.export')}<div class="flex flex-wrap gap-3"><Button variant="outline" href={`/finance/export/pdf?${exportQuery}`}>Download PDF</Button><Button variant="outline" href={`/finance/export/xlsx?${exportQuery}`}>Download Excel</Button></div>{/if}
            </Card.Content>
        </Card.Root>
    </section>
    <Dialog.Root bind:open={formOpen}>
        <Dialog.Content class="sm:max-w-3xl">
            <Dialog.Header>
                <Dialog.Title>{editing === null ? 'Add entry' : 'Edit entry'}</Dialog.Title>
                <Dialog.Description>Enter the details for this finance entry.</Dialog.Description>
            </Dialog.Header>
            <form class="space-y-4" onsubmit={(event) => { event.preventDefault(); submit(); }}>
                <div class="grid gap-3 sm:grid-cols-2">
                    <label>Date <DatePickerInput id="entry-date" name="date" label="Date" type="date" bind:value={form.date} required /></label>
                    <div class="grid gap-1"><Label for="entry-type">Type</Label><Select.Root type="single" items={[{ value: 'income', label: 'Income' }, { value: 'expense', label: 'Expense' }]} bind:value={form.type}><Select.Trigger id="entry-type" class="w-full"><Select.Value /></Select.Trigger><Select.Content><Select.Group><Select.Item value="income" label="Income">Income</Select.Item><Select.Item value="expense" label="Expense">Expense</Select.Item></Select.Group></Select.Content></Select.Root></div>
                    <label>Description <Input bind:value={form.description} maxlength={255} required /></label>
                    <label>Amount ({currency}; use a period for decimals) <Input type="text" inputmode="decimal" bind:value={form.amount} required /></label>
                </div>
                {#each Object.values(errors) as error}<p class="text-red-600" role="alert">{error}</p>{/each}
                <Dialog.Footer>
                    <Button type="button" variant="outline" onclick={resetForm}>Cancel</Button>
                    <Button type="submit">Save</Button>
                </Dialog.Footer>
            </form>
        </Dialog.Content>
    </Dialog.Root>
    <section aria-label="Finance entries">
        <DataTable {table} emptyMessage="No entries found." filterColumn="description" filterLabel="Search entries" filterPlaceholder="Search descriptions" headClass={(id) => id === 'actions' ? 'text-right' : ''} server={{
            currentPage: entries.current_page, lastPage: entries.last_page,
            perPage: entries.per_page, total: entries.total,
            search, sort: '', direction: 'desc', sortableColumns: [],
            onSearch: (value) => visitEntries(1, entries.per_page, value), onSort: () => {},
            onPageChange: (page) => visitEntries(page),
            onPerPageChange: (perPage) => visitEntries(1, perPage),
        }}>
            {#snippet actions()}
                {#if can(abilities, 'finance.create')}<Button onclick={() => { resetForm(); formOpen = true; }}>Add entry</Button>{/if}
            {/snippet}
            {#snippet filterControls()}
                <form class="grid gap-3" onsubmit={(event) => { event.preventDefault(); router.get('/finance', { period: selectedPeriod, date: selectedDate, search, per_page: entries.per_page }, { preserveScroll: true }); }}>
                    <div class="grid gap-1"><Label for="report-period">Period</Label><Select.Root type="single" items={[{ value: 'weekly', label: 'Weekly' }, { value: 'monthly', label: 'Monthly' }, { value: 'yearly', label: 'Yearly' }]} bind:value={selectedPeriod}><Select.Trigger id="report-period" class="w-full"><Select.Value /></Select.Trigger><Select.Content><Select.Group><Select.Item value="weekly" label="Weekly">Weekly</Select.Item><Select.Item value="monthly" label="Monthly">Monthly</Select.Item><Select.Item value="yearly" label="Yearly">Yearly</Select.Item></Select.Group></Select.Content></Select.Root></div>
                    <label>Date <DatePickerInput id="report-date" name="date" label="Date" type="date" bind:value={selectedDate} required /></label>
                    <Button type="submit">Apply filters</Button>
                </form>
            {/snippet}
            {#snippet cell(cell)}
                {#if cell.column.id === 'actions'}
                    <div class="flex justify-end gap-2">
                        {#if can(abilities, 'finance.update')}<Button variant="outline" onclick={() => edit(cell.row.original)}>Edit</Button>{/if}
                        {#if can(abilities, 'finance.delete')}<Button variant="outline" onclick={() => { if (confirm('Delete this entry?')) router.delete(`/finance/${cell.row.original.id}?${returnQuery}`); }}>Delete</Button>{/if}
                    </div>
                {:else if cell.column.id === 'date'}
                    {formatDate(cell.row.original.date, dateFormat)}
                {:else if cell.column.id === 'amount_cents'}
                    {formatAmount(cell.row.original.amount_cents)}
                {:else}{cell.getValue()}{/if}
            {/snippet}
        </DataTable>
    </section>
</div>
