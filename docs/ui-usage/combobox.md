# Combobox

Autocomplete input with a list of suggestions.

Showcase: `/admin/ui/combobox`. Source: [ui/components/Combobox.svelte](../../resources/js/pages/ui/components/Combobox.svelte).

[Official documentation](https://shadcn-svelte.com/docs/components/combobox). Check the installed barrel for all exported parts.

```svelte
<script lang="ts">
    import { tick } from 'svelte';
    import * as Command from '@/components/ui/command';
    import * as Popover from '@/components/ui/popover';
    import { Button } from '@/components/ui/button';
    const options = ['Laravel', 'Svelte', 'TypeScript'];
    let open = $state(false);
    let value = $state('');
    let trigger = $state<HTMLButtonElement | null>(null);
    async function choose(option: string) {
        value = option;
        open = false;
        await tick();
        trigger?.focus();
    }
</script>

<div class="flex flex-col gap-4">
    <Popover.Root bind:open>
        <Popover.Trigger bind:ref={trigger}>
            {#snippet child({ props })}<Button
                    {...props}
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    aria-label="Choose technology"
                >
                    {value || 'Choose technology'}
                </Button>{/snippet}
        </Popover.Trigger><Popover.Content class="w-64 p-0">
            <Command.Root>
                <Command.Input placeholder="Search technologies" /><Command.List
                >
                    <Command.Empty>No matches.</Command.Empty><Command.Group>
                        {#each options as option}<Command.Item
                                value={option}
                                onSelect={() => {
                                    void choose(option);
                                }}
                            >
                                {option}
                            </Command.Item>{/each}
                    </Command.Group>
                </Command.List>
            </Command.Root>
        </Popover.Content>
    </Popover.Root>
    <p role="status">Selected: {value || 'None'}</p>
</div>
```
