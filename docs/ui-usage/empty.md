# Empty

Explain an empty collection and its next action. Import from `@/components/ui/empty`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/empty';
    import { Button } from '@/components/ui/button';
</script>

<UI.Root>
    <UI.Header>
        <UI.Title>No projects yet</UI.Title>
        <UI.Description>Create your first project to get started.</UI.Description>
    </UI.Header>
    <UI.Content><Button>Create project</Button></UI.Content>
</UI.Root>
```

`EmptyMedia` reserves space for an icon or illustration. Keep the primary next step inside `EmptyContent`.

Named exports: `Empty`, `EmptyHeader`, `EmptyMedia`, `EmptyTitle`, `EmptyDescription`, `EmptyContent`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/empty/index.ts).

[Official Empty guide](https://www.shadcn-svelte.com/docs/components/empty).
