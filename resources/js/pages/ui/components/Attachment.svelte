<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Attachment", href: "/admin/ui/attachment" }] };
</script>

<script lang="ts">
    import CheckIcon from '@lucide/svelte/icons/check';
    import ClockIcon from '@lucide/svelte/icons/clock';
    import FileCodeIcon from '@lucide/svelte/icons/file-code';
    import FileTextIcon from '@lucide/svelte/icons/file-text';
    import FileWarningIcon from '@lucide/svelte/icons/file-warning';
    import RefreshCwIcon from '@lucide/svelte/icons/refresh-cw';
    import TableIcon from '@lucide/svelte/icons/table';
    import XIcon from '@lucide/svelte/icons/x';
    import * as Attachment from '@/components/ui/attachment';
    import { Spinner } from '@/components/ui/spinner';
    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';

    let { component }: { component: CatalogEntry } = $props();
    let attachmentMessage = $state('');
    const usage = `<script lang="ts">
    import CheckIcon from '@lucide/svelte/icons/check';
    import ClockIcon from '@lucide/svelte/icons/clock';
    import FileCodeIcon from '@lucide/svelte/icons/file-code';
    import FileTextIcon from '@lucide/svelte/icons/file-text';
    import FileWarningIcon from '@lucide/svelte/icons/file-warning';
    import RefreshCwIcon from '@lucide/svelte/icons/refresh-cw';
    import TableIcon from '@lucide/svelte/icons/table';
    import XIcon from '@lucide/svelte/icons/x';
    import * as Attachment from '@/components/ui/attachment';
    import { Spinner } from '@/components/ui/spinner';
<\x2fscript>

<!-- Group provides a horizontally scrollable, snapping attachment row. -->
<Attachment.Group class="w-full" role="group" aria-label="Selected attachments">
    <Attachment.Root class="w-64">
        <Attachment.Media><FileTextIcon aria-hidden="true" /></Attachment.Media>
        <Attachment.Content>
            <Attachment.Title>briefing-notes.pdf</Attachment.Title>
            <Attachment.Description>PDF · 1.4 MB</Attachment.Description>
        </Attachment.Content>
        <Attachment.Actions>
            <Attachment.Action aria-label="Remove briefing-notes.pdf">
                <XIcon aria-hidden="true" />
            </Attachment.Action>
        </Attachment.Actions>
    </Attachment.Root>
    <Attachment.Root orientation="vertical" class="w-40">
        <Attachment.Media variant="image">
            <img src="/apple-touch-icon.png" alt="Fuyutsuki app icon" />
        </Attachment.Media>
        <Attachment.Content>
            <Attachment.Title>workspace.png</Attachment.Title>
            <Attachment.Description>PNG · 32 KB</Attachment.Description>
        </Attachment.Content>
        <Attachment.Actions>
            <Attachment.Action aria-label="Remove workspace.png">
                <XIcon aria-hidden="true" />
            </Attachment.Action>
        </Attachment.Actions>
        <Attachment.Trigger>
            {#snippet child({ props })}<a href="/apple-touch-icon.png" target="_blank" rel="noreferrer" aria-label="Open workspace.png" {...props}></a>{/snippet}
        </Attachment.Trigger>
    </Attachment.Root>
    <Attachment.Root class="w-64">
        <Attachment.Media><TableIcon aria-hidden="true" /></Attachment.Media>
        <Attachment.Content>
            <Attachment.Title>customers.csv</Attachment.Title>
            <Attachment.Description>CSV · 18 KB</Attachment.Description>
        </Attachment.Content>
        <Attachment.Actions>
            <Attachment.Action aria-label="Remove customers.csv">
                <XIcon aria-hidden="true" />
            </Attachment.Action>
        </Attachment.Actions>
    </Attachment.Root>
</Attachment.Group>

<!-- Match state to upload lifecycle. -->
<div class="flex w-full max-w-sm flex-col gap-2">
    <Attachment.Root state="idle" class="w-full">
        <Attachment.Media><ClockIcon /></Attachment.Media>
        <Attachment.Content>
            <Attachment.Title>selected-file.pdf</Attachment.Title>
            <Attachment.Description>Ready to upload</Attachment.Description>
        </Attachment.Content>
    </Attachment.Root>
    <Attachment.Root state="uploading" class="w-full">
        <Attachment.Media><Spinner /></Attachment.Media>
        <Attachment.Content>
            <Attachment.Title>design-system.zip</Attachment.Title>
            <Attachment.Description>Uploading · 64%</Attachment.Description>
        </Attachment.Content>
        <Attachment.Actions>
            <Attachment.Action aria-label="Cancel upload"><XIcon /></Attachment.Action>
        </Attachment.Actions>
    </Attachment.Root>
    <Attachment.Root state="processing" class="w-full">
        <Attachment.Media><FileTextIcon /></Attachment.Media>
        <Attachment.Content>
            <Attachment.Title>market-research.pdf</Attachment.Title>
            <Attachment.Description>Processing document</Attachment.Description>
        </Attachment.Content>
    </Attachment.Root>
    <Attachment.Root state="error" class="w-full">
        <Attachment.Media><FileWarningIcon /></Attachment.Media>
        <Attachment.Content>
            <Attachment.Title>financial-model.xlsx</Attachment.Title>
            <Attachment.Description>Upload failed. Try again.</Attachment.Description>
        </Attachment.Content>
        <Attachment.Actions>
            <Attachment.Action aria-label="Retry upload"><RefreshCwIcon /></Attachment.Action>
            <Attachment.Action aria-label="Remove financial-model.xlsx"><XIcon /></Attachment.Action>
        </Attachment.Actions>
    </Attachment.Root>
    <Attachment.Root state="done" class="w-full">
        <Attachment.Media><CheckIcon /></Attachment.Media>
        <Attachment.Content>
            <Attachment.Title>uploaded-report.pdf</Attachment.Title>
            <Attachment.Description>Uploaded · 1.8 MB</Attachment.Description>
        </Attachment.Content>
    </Attachment.Root>
</div>

<!-- Three sizes and vertical orientation. -->
<div class="flex flex-wrap items-start gap-3">
    <Attachment.Root size="default">
        <Attachment.Media><FileTextIcon /></Attachment.Media>
        <Attachment.Content><Attachment.Title>Default size</Attachment.Title><Attachment.Description>PDF · 2.4 MB</Attachment.Description></Attachment.Content>
    </Attachment.Root>
    <Attachment.Root size="sm">
        <Attachment.Media><FileTextIcon /></Attachment.Media>
        <Attachment.Content><Attachment.Title>Small size</Attachment.Title><Attachment.Description>PDF · 2.4 MB</Attachment.Description></Attachment.Content>
    </Attachment.Root>
    <Attachment.Root size="xs">
        <Attachment.Media><FileTextIcon /></Attachment.Media>
        <Attachment.Content><Attachment.Title>Extra small</Attachment.Title></Attachment.Content>
    </Attachment.Root>
    <Attachment.Root orientation="vertical">
        <Attachment.Media><FileCodeIcon /></Attachment.Media>
        <Attachment.Content><Attachment.Title>renderer.tsx</Attachment.Title><Attachment.Description>TSX · 12 KB</Attachment.Description></Attachment.Content>
    </Attachment.Root>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Icon-only actions have file-specific accessible names. Attachment group items are keyboard reachable; the group scrolls horizontally."
>
    <div class="flex flex-col gap-8">
        <section class="flex flex-col gap-3">
            <h2 class="text-base font-medium">Group, image, actions and trigger</h2>
            <Attachment.Group class="w-full" role="group" aria-label="Selected attachments">
                <Attachment.Root class="w-64">
                    <Attachment.Media><FileTextIcon aria-hidden="true" /></Attachment.Media>
                    <Attachment.Content>
                        <Attachment.Title>briefing-notes.pdf</Attachment.Title>
                        <Attachment.Description>PDF · 1.4 MB</Attachment.Description>
                    </Attachment.Content>
                    <Attachment.Actions>
                        <Attachment.Action aria-label="Remove briefing-notes.pdf" onclick={() => (attachmentMessage = 'Removed briefing-notes.pdf')}>
                            <XIcon aria-hidden="true" />
                        </Attachment.Action>
                    </Attachment.Actions>
                </Attachment.Root>
                <Attachment.Root orientation="vertical" class="w-40">
                    <Attachment.Media variant="image">
                        <img src="/apple-touch-icon.png" alt="Fuyutsuki app icon" />
                    </Attachment.Media>
                    <Attachment.Content>
                        <Attachment.Title>workspace.png</Attachment.Title>
                        <Attachment.Description>PNG · 32 KB</Attachment.Description>
                    </Attachment.Content>
                    <Attachment.Actions>
                        <Attachment.Action aria-label="Remove workspace.png" onclick={() => (attachmentMessage = 'Removed workspace.png')}>
                            <XIcon aria-hidden="true" />
                        </Attachment.Action>
                    </Attachment.Actions>
                    <Attachment.Trigger>
                        {#snippet child({ props })}<a href="/apple-touch-icon.png" target="_blank" rel="noreferrer" aria-label="Open workspace.png" {...props}></a>{/snippet}
                    </Attachment.Trigger>
                </Attachment.Root>
                <Attachment.Root class="w-64">
                    <Attachment.Media><TableIcon aria-hidden="true" /></Attachment.Media>
                    <Attachment.Content>
                        <Attachment.Title>customers.csv</Attachment.Title>
                        <Attachment.Description>CSV · 18 KB</Attachment.Description>
                    </Attachment.Content>
                    <Attachment.Actions>
                        <Attachment.Action aria-label="Remove customers.csv" onclick={() => (attachmentMessage = 'Removed customers.csv')}>
                            <XIcon aria-hidden="true" />
                        </Attachment.Action>
                    </Attachment.Actions>
                </Attachment.Root>
            </Attachment.Group>
            <p role="status">{attachmentMessage}</p>
        </section>
        <section class="flex flex-col gap-3">
            <h2 class="text-base font-medium">Upload states</h2>
            <div class="flex w-full max-w-sm flex-col gap-2">
                <Attachment.Root state="idle" class="w-full">
                    <Attachment.Media><ClockIcon /></Attachment.Media>
                    <Attachment.Content>
                        <Attachment.Title>selected-file.pdf</Attachment.Title>
                        <Attachment.Description>Ready to upload</Attachment.Description>
                    </Attachment.Content>
                </Attachment.Root>
                <Attachment.Root state="uploading" class="w-full">
                    <Attachment.Media><Spinner /></Attachment.Media>
                    <Attachment.Content>
                        <Attachment.Title>design-system.zip</Attachment.Title>
                        <Attachment.Description>Uploading · 64%</Attachment.Description>
                    </Attachment.Content>
                    <Attachment.Actions>
                        <Attachment.Action aria-label="Cancel upload"><XIcon /></Attachment.Action>
                    </Attachment.Actions>
                </Attachment.Root>
                <Attachment.Root state="processing" class="w-full">
                    <Attachment.Media><FileTextIcon /></Attachment.Media>
                    <Attachment.Content>
                        <Attachment.Title>market-research.pdf</Attachment.Title>
                        <Attachment.Description>Processing document</Attachment.Description>
                    </Attachment.Content>
                </Attachment.Root>
                <Attachment.Root state="error" class="w-full">
                    <Attachment.Media><FileWarningIcon /></Attachment.Media>
                    <Attachment.Content>
                        <Attachment.Title>financial-model.xlsx</Attachment.Title>
                        <Attachment.Description>Upload failed. Try again.</Attachment.Description>
                    </Attachment.Content>
                    <Attachment.Actions>
                        <Attachment.Action aria-label="Retry upload"><RefreshCwIcon /></Attachment.Action>
                        <Attachment.Action aria-label="Remove financial-model.xlsx"><XIcon /></Attachment.Action>
                    </Attachment.Actions>
                </Attachment.Root>
                <Attachment.Root state="done" class="w-full">
                    <Attachment.Media><CheckIcon /></Attachment.Media>
                    <Attachment.Content>
                        <Attachment.Title>uploaded-report.pdf</Attachment.Title>
                        <Attachment.Description>Uploaded · 1.8 MB</Attachment.Description>
                    </Attachment.Content>
                </Attachment.Root>
            </div>
        </section>
        <section class="flex flex-col gap-3">
            <h2 class="text-base font-medium">Sizes and orientation</h2>
            <div class="flex flex-wrap items-start gap-3">
                <Attachment.Root size="default">
                    <Attachment.Media><FileTextIcon /></Attachment.Media>
                    <Attachment.Content><Attachment.Title>Default size</Attachment.Title><Attachment.Description>PDF · 2.4 MB</Attachment.Description></Attachment.Content>
                </Attachment.Root>
                <Attachment.Root size="sm">
                    <Attachment.Media><FileTextIcon /></Attachment.Media>
                    <Attachment.Content><Attachment.Title>Small size</Attachment.Title><Attachment.Description>PDF · 2.4 MB</Attachment.Description></Attachment.Content>
                </Attachment.Root>
                <Attachment.Root size="xs">
                    <Attachment.Media><FileTextIcon /></Attachment.Media>
                    <Attachment.Content><Attachment.Title>Extra small</Attachment.Title></Attachment.Content>
                </Attachment.Root>
                <Attachment.Root orientation="vertical">
                    <Attachment.Media><FileCodeIcon /></Attachment.Media>
                    <Attachment.Content><Attachment.Title>renderer.tsx</Attachment.Title><Attachment.Description>TSX · 12 KB</Attachment.Description></Attachment.Content>
                </Attachment.Root>
            </div>
        </section>
    </div>
</Showcase>
