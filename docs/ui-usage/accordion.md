# Accordion

Show expandable sections. Import from `@/components/ui/accordion`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/accordion';
</script>

<UI.Root type="single">
    <UI.Item value="billing">
        <UI.Trigger>Billing</UI.Trigger>
        <UI.Content>Manage invoices and payment details.</UI.Content>
    </UI.Item>
</UI.Root>
```

Use `type="multiple"` when several sections may stay open. `value` can be bound for controlled state.

Named exports: `Accordion`, `AccordionContent`, `AccordionItem`, `AccordionTrigger`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/accordion/index.ts).

[Official Accordion guide](https://www.shadcn-svelte.com/docs/components/accordion).
