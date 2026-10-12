# Attachment

Display a file and its upload state. Import from `@/components/ui/attachment`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/attachment';
</script>

<UI.Root state="done">
    <UI.Media>PDF</UI.Media>
    <UI.Content>
        <UI.Title>invoice.pdf</UI.Title>
        <UI.Description>Uploaded</UI.Description>
    </UI.Content>
</UI.Root>
```

Use `state="uploading"`, `processing`, `error`, or `done` to reflect the real upload status. `Group`, `Actions`, `Action`, and `Trigger` support lists and file actions.

Named exports: `Attachment`, `AttachmentGroup`, `AttachmentMedia`, `AttachmentContent`, `AttachmentTitle`, `AttachmentDescription`, `AttachmentActions`, `AttachmentAction`, `AttachmentTrigger`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/attachment/index.ts).

[Official Attachment guide](https://www.shadcn-svelte.com/docs/components/attachment).
