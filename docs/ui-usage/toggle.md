# Toggle

Represent a pressed/unpressed action. Import from `@/components/ui/toggle`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/toggle';
    let bold = $state(false);
</script>

<UI.Toggle bind:pressed={bold} aria-label="Bold text">B</UI.Toggle>
```

`pressed` is bindable. The component exports `toggleVariants`, variant and size types for consistent styling.

Named exports: `Toggle`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/toggle/index.ts).

[Official Toggle guide](https://www.shadcn-svelte.com/docs/components/toggle).
