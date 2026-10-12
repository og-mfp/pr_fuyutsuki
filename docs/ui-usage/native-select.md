# Native Select

Use a browser-native select with project styling. Import from `@/components/ui/native-select`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/native-select';
</script>

<UI.Root name="status" aria-label="Status">
    <UI.Option value="draft">Draft</UI.Option>
    <UI.Option value="published">Published</UI.Option>
</UI.Root>
```

`NativeSelectOptGroup` groups options. Use this when native keyboard and mobile picker behavior is preferred.

Named exports: `NativeSelect`, `NativeSelectOption`, `NativeSelectOptGroup`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/native-select/index.ts).

[Official Native Select guide](https://www.shadcn-svelte.com/docs/components/native-select).
