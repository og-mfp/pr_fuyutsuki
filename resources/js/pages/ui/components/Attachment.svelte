<script lang="ts">
    import * as Attachment from '@/components/ui/attachment';

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Attachment from '@/components/ui/attachment';
<\x2fscript>

<div class="flex flex-wrap items-start gap-4">
    <Attachment.Root>
        <Attachment.Content>
            <Attachment.Title>
                design.pdf
            </Attachment.Title><Attachment.Description>
                Default size
            </Attachment.Description>
        </Attachment.Content>
    </Attachment.Root>
    <Attachment.Root size="sm" state="uploading">
        <Attachment.Content>
            <Attachment.Title>
                photo.jpg
            </Attachment.Title><Attachment.Description>
                Uploading
            </Attachment.Description>
        </Attachment.Content>
    </Attachment.Root>
    <Attachment.Root orientation="vertical">
        <Attachment.Content>
            <Attachment.Title>
                notes.txt
            </Attachment.Title><Attachment.Description>
                Vertical
            </Attachment.Description>
        </Attachment.Content>
    </Attachment.Root>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Explore the examples in both themes. Use Tab to reach controls, Enter or Space to activate them, and inspect visible labels and states."
>
    <div class="flex flex-wrap items-start gap-4">
        <Attachment.Root>
            <Attachment.Content>
                <Attachment.Title>
                    design.pdf
                </Attachment.Title><Attachment.Description>
                    Default size
                </Attachment.Description>
            </Attachment.Content>
        </Attachment.Root>
        <Attachment.Root size="sm" state="uploading">
            <Attachment.Content>
                <Attachment.Title>
                    photo.jpg
                </Attachment.Title><Attachment.Description>
                    Uploading
                </Attachment.Description>
            </Attachment.Content>
        </Attachment.Root>
        <Attachment.Root orientation="vertical">
            <Attachment.Content>
                <Attachment.Title>
                    notes.txt
                </Attachment.Title><Attachment.Description>
                    Vertical
                </Attachment.Description>
            </Attachment.Content>
        </Attachment.Root>
    </div>
</Showcase>
