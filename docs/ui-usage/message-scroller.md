# Message Scroller

Keep a conversation viewport anchored as messages arrive. Import from `@/components/ui/message-scroller`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/message-scroller';
</script>

<UI.Provider>
    <UI.Root class="h-64">
        <UI.Viewport>
            <UI.Content>
                <UI.Item>First message</UI.Item>
                <UI.Item scrollAnchor>Latest message</UI.Item>
            </UI.Content>
        </UI.Viewport>
        <UI.Button aria-label="Scroll to latest message" />
    </UI.Root>
</UI.Provider>
```

Give the root a height. `scrollAnchor` marks the latest item; the exported hooks expose scroll state when custom controls are needed.

Named exports: `MessageScrollerProvider`, `MessageScroller`, `MessageScrollerViewport`, `MessageScrollerContent`, `MessageScrollerItem`, `MessageScrollerButton`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/message-scroller/index.ts).

[Official Message Scroller guide](https://www.shadcn-svelte.com/docs/components/message-scroller).
