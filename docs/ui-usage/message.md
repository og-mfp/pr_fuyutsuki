# Message

Lay out one message in a conversation. Import from `@/components/ui/message`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/message';
</script>

<UI.Root align="end">
    <UI.Content>Thanks, I will take a look.</UI.Content>
</UI.Root>
```

`MessageGroup` collects messages; `MessageAvatar`, `MessageHeader`, and `MessageFooter` add sender details and metadata.

Named exports: `Message`, `MessageGroup`, `MessageAvatar`, `MessageContent`, `MessageHeader`, `MessageFooter`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/message/index.ts).

[Official Message guide](https://www.shadcn-svelte.com/docs/components/message).
