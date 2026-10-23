<script lang="ts">
    import type { Snippet } from 'svelte';
    import * as Primitive from '@/components/ui/accordion';
    import { cn } from '@/lib/utils';

    export type AccordionItem = {
        value: string;
        title: string;
        content?: string;
        disabled?: boolean;
    };
    type Common = { items: AccordionItem[]; class?: string; content?: Snippet<[AccordionItem]> };
    type Props = Common & (
        | { type: 'single'; value?: string; defaultValue?: string; onValueChange?: (value: string) => void }
        | { type: 'multiple'; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void }
    );
    let props: Props = $props();
</script>

{#if props.type === 'single'}
    <Primitive.Root type="single" value={props.value ?? props.defaultValue} onValueChange={props.onValueChange} class={cn(props.class)}>
        {#each props.items as item (item.value)}
            <Primitive.Item value={item.value} disabled={item.disabled}>
                <Primitive.Trigger>{item.title}</Primitive.Trigger>
                <Primitive.Content>{#if props.content}{@render props.content(item)}{:else}{item.content}{/if}</Primitive.Content>
            </Primitive.Item>
        {/each}
    </Primitive.Root>
{:else if props.type === 'multiple'}
    <Primitive.Root type="multiple" value={props.value ?? props.defaultValue} onValueChange={props.onValueChange} class={cn(props.class)}>
        {#each props.items as item (item.value)}
            <Primitive.Item value={item.value} disabled={item.disabled}>
                <Primitive.Trigger>{item.title}</Primitive.Trigger>
                <Primitive.Content>{#if props.content}{@render props.content(item)}{:else}{item.content}{/if}</Primitive.Content>
            </Primitive.Item>
        {/each}
    </Primitive.Root>
{/if}
