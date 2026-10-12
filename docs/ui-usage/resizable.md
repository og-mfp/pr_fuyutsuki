# Resizable

Allow users to resize adjacent panes. Import from `@/components/ui/resizable`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/resizable';
</script>

<UI.ResizablePaneGroup direction="horizontal" class="h-64">
    <UI.ResizablePane>Sidebar content</UI.ResizablePane>
    <UI.ResizableHandle withHandle />
    <UI.ResizablePane>Main content</UI.ResizablePane>
</UI.ResizablePaneGroup>
```

Give the pane group a size. Use `direction="vertical"` for stacked panes.

Named exports: `ResizablePaneGroup`, `ResizablePane`, `ResizableHandle`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/resizable/index.ts).

[Official Resizable guide](https://www.shadcn-svelte.com/docs/components/resizable).
