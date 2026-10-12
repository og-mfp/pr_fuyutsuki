# Combobox

The official Combobox category is a composition of the installed [Popover](popover.md) and [Command](command.md) components. Use it when someone must search a long list before choosing a value. There is no separate `combobox` import.

```svelte
<script lang="ts">
    import { tick } from 'svelte';
    import { Button } from '@/components/ui/button';
    import * as Command from '@/components/ui/command';
    import * as Popover from '@/components/ui/popover';

    const choices = ['Svelte', 'Laravel', 'PostgreSQL'];
    let open = $state(false);
    let value = $state('');
    let trigger = $state<HTMLButtonElement>();

    async function choose(choice: string) {
        value = choice;
        open = false;
        await tick();
        trigger?.focus();
    }
</script>

<Popover.Root bind:open>
    <Popover.Trigger bind:ref={trigger}>
        {#snippet child({ props })}
            <Button {...props} variant="outline" role="combobox" aria-expanded={open}>
                {value || 'Choose a stack'}
            </Button>
        {/snippet}
    </Popover.Trigger>
    <Popover.Content class="p-0">
        <Command.Root>
            <Command.Input placeholder="Search stacks" />
            <Command.List>
                <Command.Empty>No matches</Command.Empty>
                <Command.Group>
                    {#each choices as choice}
                        <Command.Item value={choice} onSelect={() => choose(choice)}>{choice}</Command.Item>
                    {/each}
                </Command.Group>
            </Command.List>
        </Command.Root>
    </Popover.Content>
</Popover.Root>
```

Keep the trigger's accessible name and return focus to it after selection. [Official Combobox guide](https://www.shadcn-svelte.com/docs/components/combobox).
