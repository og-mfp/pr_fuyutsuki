<script lang="ts">
    import ChevronDown from '@lucide/svelte/icons/chevron-down';
    import X from '@lucide/svelte/icons/x';
    import * as DropdownMenu from '@/components/ui/dropdown-menu';
    import * as Field from '@/components/ui/field';
    import { Input } from '@/components/ui/input';
    import * as InputGroup from '@/components/ui/input-group';

    let empty = $state('');
    let filled = $state('Filled value');
    let invalid = $state('Invalid value');
    let sizes = $state({ xs: '', sm: '', default: '', lg: '' });
    let colors = $state({ default: '', warning: '', danger: '', success: '', info: '' });
    let quantity = $state<number | undefined>(2);
    let numeric = $state('25');
    let amount = $state('125.00');
    let domain = $state('example');
    let protocol = $state('https://');
    let topLevelDomain = $state('.com');
</script>

{#snippet clearButton(show: boolean, clear: () => void)}
    {#if show}
        <InputGroup.Addon align="inline-end">
            <InputGroup.Button aria-label="Clear input" title="Clear input" size="icon-xs" onclick={clear}><X /></InputGroup.Button>
        </InputGroup.Addon>
    {/if}
{/snippet}

<div class="flex max-w-3xl flex-col gap-8">
    <section class="flex flex-col gap-3">
        <h3 class="font-medium">States</h3>
        <Field.Group class="sm:grid sm:grid-cols-2">
            <Field.Field>
                <Field.Label for="input-empty">Empty</Field.Label>
                <InputGroup.Root><InputGroup.Input id="input-empty" placeholder="Empty" bind:value={empty} />{@render clearButton(empty.length > 0, () => (empty = ''))}</InputGroup.Root>
            </Field.Field>
            <Field.Field>
                <Field.Label for="input-filled">Filled</Field.Label>
                <InputGroup.Root><InputGroup.Input id="input-filled" bind:value={filled} />{@render clearButton(filled.length > 0, () => (filled = ''))}</InputGroup.Root>
            </Field.Field>
            <Field.Field data-invalid>
                <Field.Label for="input-invalid">Invalid</Field.Label>
                <InputGroup.Root><InputGroup.Input id="input-invalid" aria-invalid bind:value={invalid} />{@render clearButton(invalid.length > 0, () => (invalid = ''))}</InputGroup.Root>
            </Field.Field>
            <Field.Field data-disabled><Field.Label for="input-disabled">Disabled</Field.Label><Input id="input-disabled" placeholder="Disabled" disabled /></Field.Field>
        </Field.Group>
    </section>

    <section class="flex flex-col gap-3">
        <h3 class="font-medium">Sizes</h3>
        <div class="grid gap-3 sm:grid-cols-2">
            <InputGroup.Root size="xs"><InputGroup.Input size="xs" aria-label="Extra small input" placeholder="Extra small" bind:value={sizes.xs} />{@render clearButton(sizes.xs.length > 0, () => (sizes.xs = ''))}</InputGroup.Root>
            <InputGroup.Root size="sm"><InputGroup.Input size="sm" aria-label="Small input" placeholder="Small" bind:value={sizes.sm} />{@render clearButton(sizes.sm.length > 0, () => (sizes.sm = ''))}</InputGroup.Root>
            <InputGroup.Root><InputGroup.Input aria-label="Default input" placeholder="Default" bind:value={sizes.default} />{@render clearButton(sizes.default.length > 0, () => (sizes.default = ''))}</InputGroup.Root>
            <InputGroup.Root size="lg"><InputGroup.Input size="lg" aria-label="Large input" placeholder="Large" bind:value={sizes.lg} />{@render clearButton(sizes.lg.length > 0, () => (sizes.lg = ''))}</InputGroup.Root>
        </div>
    </section>

    <section class="flex flex-col gap-3">
        <h3 class="font-medium">Colors</h3>
        <div class="grid gap-3 sm:grid-cols-2">
            <InputGroup.Root><InputGroup.Input aria-label="Default color input" placeholder="Default" bind:value={colors.default} />{@render clearButton(colors.default.length > 0, () => (colors.default = ''))}</InputGroup.Root>
            <InputGroup.Root variant="warning"><InputGroup.Input aria-label="Warning color input" placeholder="Warning" bind:value={colors.warning} />{@render clearButton(colors.warning.length > 0, () => (colors.warning = ''))}</InputGroup.Root>
            <InputGroup.Root variant="danger"><InputGroup.Input aria-label="Danger color input" placeholder="Danger" bind:value={colors.danger} />{@render clearButton(colors.danger.length > 0, () => (colors.danger = ''))}</InputGroup.Root>
            <InputGroup.Root variant="success"><InputGroup.Input aria-label="Success color input" placeholder="Success" bind:value={colors.success} />{@render clearButton(colors.success.length > 0, () => (colors.success = ''))}</InputGroup.Root>
            <InputGroup.Root variant="info"><InputGroup.Input aria-label="Info color input" placeholder="Info" bind:value={colors.info} />{@render clearButton(colors.info.length > 0, () => (colors.info = ''))}</InputGroup.Root>
        </div>
    </section>

    <section class="flex flex-col gap-3">
        <h3 class="font-medium">Numbers</h3>
        <Field.Group class="sm:grid sm:grid-cols-2">
            <Field.Field>
                <Field.Label for="input-number-stepper">With stepper</Field.Label>
                <InputGroup.Root><InputGroup.Input id="input-number-stepper" type="number" step="1" bind:value={quantity} />{@render clearButton(quantity !== undefined, () => (quantity = undefined))}</InputGroup.Root>
            </Field.Field>
            <Field.Field>
                <Field.Label for="input-number-plain">Without stepper</Field.Label>
                <InputGroup.Root><InputGroup.Input id="input-number-plain" inputmode="decimal" bind:value={numeric} />{@render clearButton(numeric.length > 0, () => (numeric = ''))}</InputGroup.Root>
            </Field.Field>
        </Field.Group>
    </section>

    <section class="flex flex-col gap-3">
        <h3 class="font-medium">Prefix and suffix</h3>
        <Field.Group>
            <Field.Field>
                <Field.Label for="input-affixes">Text prefix and suffix</Field.Label>
                <InputGroup.Root>
                    <InputGroup.Input id="input-affixes" inputmode="decimal" bind:value={amount} />
                    <InputGroup.Addon align="inline-start"><InputGroup.Text>$</InputGroup.Text></InputGroup.Addon>
                    <InputGroup.Addon align="inline-end"><InputGroup.Text>USD</InputGroup.Text></InputGroup.Addon>
                    {@render clearButton(amount.length > 0, () => (amount = ''))}
                </InputGroup.Root>
            </Field.Field>
            <Field.Field>
                <Field.Label for="input-dropdown-affixes">Dropdown prefix and suffix</Field.Label>
                <InputGroup.Root>
                    <InputGroup.Input id="input-dropdown-affixes" aria-label="Domain" bind:value={domain} />
                    <InputGroup.Addon align="inline-start">
                        <DropdownMenu.Root>
                            <DropdownMenu.Trigger>{#snippet child({ props })}<InputGroup.Button {...props}>{protocol}<ChevronDown /></InputGroup.Button>{/snippet}</DropdownMenu.Trigger>
                            <DropdownMenu.Content align="start"><DropdownMenu.Group><DropdownMenu.Item onSelect={() => (protocol = 'https://')}>https://</DropdownMenu.Item><DropdownMenu.Item onSelect={() => (protocol = 'http://')}>http://</DropdownMenu.Item></DropdownMenu.Group></DropdownMenu.Content>
                        </DropdownMenu.Root>
                    </InputGroup.Addon>
                    <InputGroup.Addon align="inline-end">
                        <DropdownMenu.Root>
                            <DropdownMenu.Trigger>{#snippet child({ props })}<InputGroup.Button {...props}>{topLevelDomain}<ChevronDown /></InputGroup.Button>{/snippet}</DropdownMenu.Trigger>
                            <DropdownMenu.Content align="end"><DropdownMenu.Group><DropdownMenu.Item onSelect={() => (topLevelDomain = '.com')}>.com</DropdownMenu.Item><DropdownMenu.Item onSelect={() => (topLevelDomain = '.org')}>.org</DropdownMenu.Item><DropdownMenu.Item onSelect={() => (topLevelDomain = '.dev')}>.dev</DropdownMenu.Item></DropdownMenu.Group></DropdownMenu.Content>
                        </DropdownMenu.Root>
                    </InputGroup.Addon>
                    {@render clearButton(domain.length > 0, () => (domain = ''))}
                </InputGroup.Root>
            </Field.Field>
        </Field.Group>
    </section>
</div>
