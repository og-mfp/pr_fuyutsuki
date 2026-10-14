<script lang="ts">
    import * as Attachment from '@/components/ui/attachment';
</script>

<div class="flex flex-wrap items-start gap-4">
    <Attachment.Root><Attachment.Content><Attachment.Title>design.pdf</Attachment.Title><Attachment.Description>Default size</Attachment.Description></Attachment.Content></Attachment.Root>
    <Attachment.Root size="sm" state="uploading"><Attachment.Content><Attachment.Title>photo.jpg</Attachment.Title><Attachment.Description>Uploading</Attachment.Description></Attachment.Content></Attachment.Root>
    <Attachment.Root orientation="vertical"><Attachment.Content><Attachment.Title>notes.txt</Attachment.Title><Attachment.Description>Vertical</Attachment.Description></Attachment.Content></Attachment.Root>
</div>
